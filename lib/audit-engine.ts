import { isIP } from "node:net";

export interface AuditPayload {
  url?: string;
  leaks?: unknown[];
  [key: string]: unknown;
}

export type AuditEngineResult =
  | { payload: AuditPayload }
  | { error: string; status: number };

export function validateAuditUrl(raw: string): string {
  const input = raw.trim();

  if (!input || input.length > 2048) {
    throw new Error("Please provide a valid product page URL.");
  }

  const candidate = /^https?:\/\//i.test(input) ? input : `https://${input}`;
  let parsed: URL;

  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error("Invalid product page URL.");
  }

  const hostname = parsed.hostname.toLowerCase().replace(/\.$/, "");

  if (
    !["http:", "https:"].includes(parsed.protocol) ||
    parsed.username ||
    parsed.password ||
    !hostname ||
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    isIP(hostname)
  ) {
    throw new Error("Only public website URLs are allowed.");
  }

  return parsed.toString();
}

export async function requestAudit(url: string): Promise<AuditEngineResult> {
  const engineUrl = process.env.CRO_ENGINE_URL?.trim();

  if (!engineUrl) {
    return { error: "Audit engine is not configured.", status: 503 };
  }

  try {
    const upstream = await fetch(`${engineUrl.replace(/\/+$/, "")}/audit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });

    const payload: unknown = await upstream.json().catch(() => null);

    if (!upstream.ok) {
      const error =
        payload && typeof payload === "object"
          ? (payload as { detail?: unknown; error?: unknown }).detail ??
            (payload as { error?: unknown }).error
          : undefined;

      return {
        error:
          typeof error === "string"
            ? error
            : "The audit engine could not complete this scan.",
        status:
          upstream.status === 400 || upstream.status === 422
            ? upstream.status
            : 502,
      };
    }

    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return {
        error: "The audit engine returned an invalid response.",
        status: 502,
      };
    }

    return { payload: payload as AuditPayload };
  } catch {
    return {
      error: "The audit engine is unavailable. No report was generated.",
      status: 503,
    };
  }
}
