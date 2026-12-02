from __future__ import annotations

import asyncio
import ipaddress
import json
import socket
import time
from datetime import datetime, timezone
from urllib.parse import urljoin, urlsplit

import httpx
from bs4 import BeautifulSoup
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="ConvAudit CRO Engine", version="3.0.0")

MAX_HTML_BYTES = 2 * 1024 * 1024
MAX_REDIRECTS = 5
TIMEOUT_SECONDS = 12.0

class AuditRequest(BaseModel):
    url: str = Field(min_length=1, max_length=2048)

class Leak(BaseModel):
    id: str
    title: str
    severity: str
    finding: str
    evidence: str
    fix: str

class AuditResponse(BaseModel):
    url: str
    score: int
    grade: str
    checksRun: int
    passedChecks: int
    failedChecks: int
    unknownChecks: int
    leaks: list[Leak]
    engine: str
    scannedAt: str

CATALOG = {
    "schema": {
        "title": "Product structured data not detected",
        "severity": "warning",
        "finding": "No Product JSON-LD structured data was found in the fetched HTML.",
    },
    "cta": {
        "title": "Add-to-cart action not detected",
        "severity": "critical",
        "finding": "No recognizable purchase action was found in the fetched HTML.",
    },
    "shipping": {
        "title": "Shipping information not detected",
        "severity": "warning",
        "finding": "No shipping or delivery information was found in the fetched page text.",
    },
    "returns": {
        "title": "Returns information not detected",
        "severity": "warning",
        "finding": "No return, refund or exchange information was found in the fetched page text.",
    },
    "reviews": {
        "title": "Customer review signals not detected",
        "severity": "opportunity",
        "finding": "No recognizable review or rating text or common review-provider marker was found.",
    },
}

def normalize_url(raw: str) -> str:
    raw = raw.strip()
    candidate = raw if raw.lower().startswith(("http://", "https://")) else "https://" + raw

    try:
        parsed = urlsplit(candidate)
        host = parsed.hostname
        port = parsed.port
    except ValueError:
        raise HTTPException(status_code=422, detail="Invalid URL.")

    if parsed.scheme not in ("http", "https") or not host or parsed.username or parsed.password:
        raise HTTPException(status_code=422, detail="Only public HTTP or HTTPS URLs are allowed.")

    host = host.rstrip(".").lower()

    if not host or host == "localhost" or host.endswith((".localhost", ".local", ".internal")):
        raise HTTPException(status_code=422, detail="Local and internal hosts are not allowed.")

    try:
        ip = ipaddress.ip_address(host)
        if not ip.is_global:
            raise HTTPException(status_code=422, detail="Private or reserved IP addresses are not allowed.")
    except ValueError:
        if "." not in host or any(not part for part in host.split(".")):
            raise HTTPException(status_code=422, detail="Invalid public hostname.")

    if port is not None and not (1 <= port <= 65535):
        raise HTTPException(status_code=422, detail="Invalid port.")

    return candidate

async def ensure_public_host(url: str) -> None:
    host = urlsplit(url).hostname
    if not host:
        raise HTTPException(status_code=422, detail="Invalid hostname.")

    try:
        literal = ipaddress.ip_address(host)
        addresses = [literal]
    except ValueError:
        try:
            loop = asyncio.get_running_loop()
            records = await loop.getaddrinfo(host, None, type=socket.SOCK_STREAM)
            addresses = list({ipaddress.ip_address(item[4][0]) for item in records})
        except (OSError, ValueError):
            raise HTTPException(status_code=502, detail="Website hostname could not be resolved.")

    if not addresses or any(not address.is_global for address in addresses):
        raise HTTPException(status_code=422, detail="Website resolves to a private or reserved address.")

async def fetch_html(start_url: str) -> tuple[str, str]:
    current = start_url
    headers = {
        "User-Agent": "ConvAuditBot/3.0",
        "Accept": "text/html,application/xhtml+xml",
    }

    async with httpx.AsyncClient(
        timeout=httpx.Timeout(TIMEOUT_SECONDS),
        follow_redirects=False,
        headers=headers,
    ) as client:
        for redirect_count in range(MAX_REDIRECTS + 1):
            await ensure_public_host(current)

            async with client.stream("GET", current) as response:
                if response.status_code in (301, 302, 303, 307, 308):
                    location = response.headers.get("location")
                    if not location:
                        raise HTTPException(status_code=502, detail="Invalid website redirect.")
                    if redirect_count >= MAX_REDIRECTS:
                        raise HTTPException(status_code=502, detail="Too many redirects.")

                    current = normalize_url(urljoin(current, location))
                    continue

                if response.status_code >= 400:
                    raise HTTPException(
                        status_code=502,
                        detail=f"Product page returned HTTP {response.status_code}."
                    )

                content_type = response.headers.get("content-type", "").lower()
                if "text/html" not in content_type and "application/xhtml+xml" not in content_type:
                    raise HTTPException(status_code=422, detail="URL did not return an HTML page.")

                length = response.headers.get("content-length")
                if length and length.isdigit() and int(length) > MAX_HTML_BYTES:
                    raise HTTPException(status_code=413, detail="Page is too large to audit.")

                chunks = []
                total = 0

                async for chunk in response.aiter_bytes():
                    total += len(chunk)
                    if total > MAX_HTML_BYTES:
                        raise HTTPException(status_code=413, detail="Page is too large to audit.")
                    chunks.append(chunk)

                encoding = response.encoding or "utf-8"
                html = b"".join(chunks).decode(encoding, errors="replace")
                return html, str(response.url)

    raise HTTPException(status_code=502, detail="Unable to fetch product page.")

def has_product_schema(soup: BeautifulSoup) -> bool:
    return next(product_schema_items(soup), None) is not None

def product_schema_items(soup: BeautifulSoup):
    for tag in soup.find_all("script", attrs={"type": "application/ld+json"}):
        raw = tag.string or tag.get_text() or ""
        try:
            data = json.loads(raw)
        except (json.JSONDecodeError, TypeError):
            continue

        stack = data if isinstance(data, list) else [data]
        while stack:
            item = stack.pop()
            if isinstance(item, dict):
                types = item.get("@type", [])
                if isinstance(types, str):
                    types = [types]
                elif not isinstance(types, list):
                    types = []
                if any(str(value).rsplit("/", 1)[-1].lower() == "product" for value in types):
                    yield item

                graph = item.get("@graph")
                if isinstance(graph, list):
                    stack.extend(graph)
            elif isinstance(item, list):
                stack.extend(item)

def clean_value(value, limit: int = 300) -> str | None:
    if value is None or isinstance(value, (dict, list)):
        return None
    text = " ".join(str(value).split())
    return text[:limit] if text else None

def offer_values(product: dict):
    offers = product.get("offers")
    candidates = offers if isinstance(offers, list) else [offers]
    for offer in candidates:
        if not isinstance(offer, dict):
            continue
        price = offer.get("price")
        if price is None:
            price = offer.get("lowPrice")
        if isinstance(price, dict):
            price = price.get("@value") or price.get("value")
        currency = offer.get("priceCurrency")
        if price is not None or currency is not None:
            return clean_value(price, 80), clean_value(currency, 10)
    return None, None

def meta_content(soup: BeautifulSoup, names: set[str]) -> str | None:
    for tag in soup.find_all("meta"):
        key = str(tag.get("property") or tag.get("name") or "").lower()
        if key in names:
            value = clean_value(tag.get("content"), 300)
            if value:
                return value
    return None

def element_value(element, attribute_names: tuple[str, ...]) -> str | None:
    for attribute in attribute_names:
        value = element.get(attribute)
        if value:
            return clean_value(value, 300)
    return clean_value(element.get_text(" ", strip=True), 300)

def extract_product_details(soup: BeautifulSoup) -> tuple[str | None, str | None, str | None]:
    schema_name = schema_price = schema_currency = None
    for product in product_schema_items(soup):
        schema_name = schema_name or clean_value(product.get("name"), 300)
        price, currency = offer_values(product)
        schema_price = schema_price or price
        schema_currency = schema_currency or currency
        if schema_name and schema_price and schema_currency:
            break

    meta_name = meta_content(soup, {
        "og:title", "twitter:title", "product:title",
    })
    meta_price = meta_content(soup, {
        "product:price:amount", "og:price:amount", "price",
    })
    meta_currency = meta_content(soup, {
        "product:price:currency", "og:price:currency", "pricecurrency",
    })

    dom_name = dom_price = dom_currency = None
    for selector in (
        '[itemprop="name"]', "h1.product-title", "h1.product__title",
        "[data-product-title]", "h1",
    ):
        element = soup.select_one(selector)
        if element:
            dom_name = element_value(element, ("content", "data-product-title"))
            if dom_name:
                break

    for selector in (
        '[itemprop="price"]', "[data-product-price]", ".product-price",
        ".product__price", "[class*='product-price']", "[id*='product-price']",
    ):
        element = soup.select_one(selector)
        if element:
            dom_price = element_value(
                element, ("content", "data-product-price", "data-price", "value")
            )
            if dom_price:
                break

    for selector in (
        '[itemprop="priceCurrency"]', "[data-price-currency]",
        "[data-currency]", ".price-currency",
    ):
        element = soup.select_one(selector)
        if element:
            dom_currency = element_value(
                element, ("content", "data-price-currency", "data-currency")
            )
            if dom_currency:
                break

    return (
        schema_name or meta_name or dom_name,
        schema_price or meta_price or dom_price,
        schema_currency or meta_currency or dom_currency,
    )

def tailored_fix(key: str, product_name: str | None, price: str | None, currency: str | None) -> str:
    name = product_name or "this product"
    item = f'"{name}"'
    if price and currency:
        price_text = price if price.upper().startswith(f"{currency.upper()} ") else f"{currency} {price}"
        price_context = f" listed at {price_text}"
    elif price:
        price_context = f" listed at {price}"
    elif currency:
        price_context = f" at the listed price in {currency}"
    else:
        price_context = " at the price shown on the page"

    fixes = {
        "schema": (
            f'Add Product JSON-LD for {item}{price_context}, with an Offer whose price, '
            "priceCurrency, and availability match the live listing."
        ),
        "cta": (
            f'Place a clearly labelled “Add to cart” button beside the options and price for '
            f'{item}{price_context}, and make its action add the selected variant.'
        ),
        "shipping": (
            f'Show the shipping cost and delivery estimate next to the purchase details for '
            f'{item}{price_context}; link to the full shipping policy.'
        ),
        "returns": (
            f'Summarize the actual return or exchange window beside the purchase details for '
            f'{item}{price_context}, and link to the complete policy.'
        ),
        "reviews": (
            f'Show the genuine rating and review count near the purchase action for '
            f'{item}{price_context}; do not add ratings unless customers have submitted them.'
        ),
    }
    return fixes[key]

def analyze_html(html: str):
    soup = BeautifulSoup(html, "html.parser")
    text = " ".join(soup.get_text(" ", strip=True).lower().split())
    html_lower = html.lower()
    product_name, product_price, product_currency = extract_product_details(soup)

    checks = [
        ("schema", has_product_schema(soup),
         "Product JSON-LD scripts were inspected."),
        ("cta", any(word in text or word in html_lower for word in (
            "add to cart", "add to bag", "buy now", "add item"
        )),
         "Fetched text and HTML markup were searched for purchase actions."),
        ("shipping", any(word in text for word in (
            "shipping", "delivery", "dispatch"
        )),
         "Fetched page text was searched for shipping terms."),
        ("returns", any(word in text for word in (
            "return policy", "returns", "refund", "exchange"
        )),
         "Fetched page text was searched for returns terms."),
        ("reviews", any(word in text for word in (
            "reviews", "review", "ratings", "rating", "stars"
        )) or any(marker in html_lower for marker in (
            "judge.me", "okendo", "yotpo", "loox", "trustpilot"
        )),
         "Fetched text and common review-provider markers were inspected."),
    ]

    leaks = []
    passed = 0

    for key, found, evidence in checks:
        if found:
            passed += 1
            continue

        item = CATALOG[key]
        leaks.append(Leak(
            id=key,
            title=item["title"],
            severity=item["severity"],
            finding=item["finding"],
            evidence=evidence,
            fix=tailored_fix(key, product_name, product_price, product_currency),
        ))

    return leaks, passed, len(checks)

@app.post("/audit", response_model=AuditResponse)
async def run_audit(payload: AuditRequest):
    url = normalize_url(payload.url)

    try:
        html, final_url = await fetch_html(url)
    except HTTPException:
        raise
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="The website took too long to respond.")
    except httpx.RequestError:
        raise HTTPException(status_code=502, detail="Could not connect to the product page.")

    leaks, passed, checks_run = analyze_html(html)
    failed = len(leaks)

    score = round((passed / checks_run) * 100) if checks_run else 0
    grade = (
        "A" if score >= 90 else
        "B" if score >= 80 else
        "C" if score >= 70 else
        "D" if score >= 60 else "F"
    )

    return AuditResponse(
        url=final_url,
        score=score,
        grade=grade,
        checksRun=checks_run,
        passedChecks=passed,
        failedChecks=failed,
        unknownChecks=0,
        leaks=leaks,
        engine="ConvAudit CRO Engine v3.0.0",
        scannedAt=datetime.now(timezone.utc).isoformat(),
    )

@app.get("/health")
def health():
    return {"status": "ok", "engine": "ConvAudit CRO Engine v3.0.0"}
