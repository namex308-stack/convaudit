# ConvAudit

ConvAudit helps ecommerce teams find practical ways to improve product pages. Enter a publicly accessible product-page URL to get an automated audit powered by a Next.js web app and a FastAPI analysis engine.

## Features

- Audits publicly accessible ecommerce product pages without requiring a store login or plugin.
- Provides a free summary and optional one-time paid report with one follow-up re-examination.
- Includes contact and information pages covering the service, privacy, terms, and disclaimers.
- Uses Paddle for checkout, Supabase Postgres for purchase state, and Resend for contact messages when configured.

## Requirements

- Node.js 20.9 or later
- Python 3.10 or later
- PostgreSQL/Supabase, Paddle, and Resend accounts only if enabling the corresponding production features

## Local development

1. Install the JavaScript dependencies:

   ```powershell
   npm ci
   ```

2. Create and install the Python environment:

   ```powershell
   python -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
   ```

3. Create `.env.local` from the example and set `CRO_ENGINE_URL`:

   ```powershell
   Copy-Item .env.example .env.local
   ```

4. In one terminal, start the audit engine:

   ```powershell
   .\.venv\Scripts\python.exe -m uvicorn main:app --app-dir backend --reload --port 8000
   ```

5. In another terminal, start the web app:

   ```powershell
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000). The default `CRO_ENGINE_URL` in the example points to the local engine at `http://127.0.0.1:8000`.

## Optional service configuration

Copy the variables below into `.env.local` and configure only the services you intend to use. Never commit `.env.local` or production credentials.

### Contact form

Set `RESEND_API_KEY`, `CONTACT_EMAIL`, and `CONTACT_FROM_EMAIL` to enable contact message delivery. Verify the sending domain with Resend before using its address in `CONTACT_FROM_EMAIL`.

### Paid reports

Set `PADDLE_API_KEY`, `PADDLE_PRICE_ID`, `SUPABASE_DB_URL`, `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN`, and `NEXT_PUBLIC_PADDLE_ENVIRONMENT`. Create a one-time Paddle price for $9 USD, use `sandbox` while testing and `production` for a live Paddle account, and set Paddle's default payment link to the deployed ConvAudit URL.

Apply [`db/migrations/20261202000000_paddle_audit_purchases.sql`](db/migrations/20261202000000_paddle_audit_purchases.sql) to the Supabase Postgres database before enabling paid reports. Paddle API keys and the database URL are server-only secrets; only the client token and environment setting use the `NEXT_PUBLIC_` prefix.

## Validation

```powershell
npm run lint
npm run build
.\.venv\Scripts\python.exe -m compileall -q backend
```

## Project structure

```text
app/          Next.js routes, pages, and API endpoints
backend/      FastAPI audit engine
components/   Shared UI components
db/           Database migrations
lib/          Audit, payment, and purchase-store helpers
```
