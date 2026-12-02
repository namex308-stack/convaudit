export interface PaddleTransaction {
  id: string;
  status: string;
  created_at: string;
  custom_data?: { reportUrl?: unknown } | null;
  checkout?: { url?: string | null } | null;
  items?: Array<{
    quantity: number;
    price?: {
      id?: string;
      billing_cycle?: { interval: string; frequency: number } | null;
      unit_price?: { amount: string; currency_code: string };
    };
  }>;
}

interface PaddleConfig {
  apiKey: string;
  priceId: string;
  environment: "sandbox" | "production";
}

export class PaddleConfigurationError extends Error {}

export class PaddleApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export function getPaddleConfig(): PaddleConfig {
  const apiKey = process.env.PADDLE_API_KEY?.trim();
  const priceId = process.env.PADDLE_PRICE_ID?.trim();
  const environment = process.env.NEXT_PUBLIC_PADDLE_ENVIRONMENT?.trim();
  const clientToken = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN?.trim();

  if (!apiKey || !priceId || !clientToken) {
    throw new PaddleConfigurationError(
      "Paddle billing is not fully configured.",
    );
  }
  if (!/^pri_[a-z\d]{26}$/.test(priceId)) {
    throw new PaddleConfigurationError("PADDLE_PRICE_ID is invalid.");
  }
  if (environment !== "sandbox" && environment !== "production") {
    throw new PaddleConfigurationError(
      "NEXT_PUBLIC_PADDLE_ENVIRONMENT must be sandbox or production.",
    );
  }

  return { apiKey, priceId, environment };
}

function apiBaseUrl(environment: PaddleConfig["environment"]) {
  return environment === "sandbox"
    ? "https://sandbox-api.paddle.com"
    : "https://api.paddle.com";
}

async function paddleRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const config = getPaddleConfig();
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl(config.environment)}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
        ...init.headers,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new PaddleApiError("Paddle could not be reached.", 502);
  }

  if (!response.ok) {
    throw new PaddleApiError(
      `Paddle request failed with status ${response.status}.`,
      response.status === 404 ? 404 : 502,
    );
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new PaddleApiError("Paddle returned an invalid response.", 502);
  }
}

export async function createPaddleTransaction(reportUrl: string) {
  const config = getPaddleConfig();
  const result = await paddleRequest<{ data?: PaddleTransaction }>(
    "/transactions",
    {
      method: "POST",
      body: JSON.stringify({
        collection_mode: "automatic",
        items: [{ price_id: config.priceId, quantity: 1 }],
        custom_data: { reportUrl },
      }),
    },
  );
  const transaction = result.data;
  if (
    !transaction ||
    !/^txn_[a-z\d]{26}$/.test(transaction.id) ||
    typeof transaction.checkout?.url !== "string"
  ) {
    throw new PaddleApiError(
      "Paddle did not return a transaction checkout URL.",
      502,
    );
  }
  return transaction;
}

export async function getPaddleTransaction(
  transactionId: string,
): Promise<PaddleTransaction> {
  const result = await paddleRequest<{ data?: PaddleTransaction }>(
    `/transactions/${encodeURIComponent(transactionId)}`,
  );
  if (!result.data) {
    throw new PaddleApiError("Paddle did not return the transaction.", 502);
  }
  return result.data;
}

export function isPaidAuditPurchase(
  transaction: PaddleTransaction,
): boolean {
  const config = getPaddleConfig();
  const [item] = transaction.items ?? [];
  return (
    /^txn_[a-z\d]{26}$/.test(transaction.id) &&
    transaction.status === "completed" &&
    transaction.items?.length === 1 &&
    item?.quantity === 1 &&
    item.price?.id === config.priceId &&
    item.price.billing_cycle === null &&
    item.price.unit_price?.amount === "900" &&
    item.price.unit_price.currency_code === "USD" &&
    typeof transaction.custom_data?.reportUrl === "string"
  );
}

export function transactionReportUrl(
  transaction: PaddleTransaction,
): string | null {
  const reportUrl = transaction.custom_data?.reportUrl;
  return typeof reportUrl === "string" ? reportUrl : null;
}
