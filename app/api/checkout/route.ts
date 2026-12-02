import { NextResponse } from "next/server";
import {
  createPaddleTransaction,
  PaddleApiError,
  PaddleConfigurationError,
} from "@/lib/paddle";
import {
  createPurchaseRecord,
  PurchaseStoreConfigurationError,
} from "@/lib/purchase-store";
import { validateAuditUrl } from "@/lib/audit-engine";

export async function POST(req: Request) {
  let body: { reportUrl?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid checkout request." },
      { status: 400 },
    );
  }

  let reportUrl: string;
  try {
    reportUrl = validateAuditUrl(
      typeof body.reportUrl === "string" ? body.reportUrl : "",
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "A valid product page is required before checkout.",
      },
      { status: 422 },
    );
  }

  try {
    const transaction = await createPaddleTransaction(reportUrl);
    await createPurchaseRecord(
      transaction.id,
      reportUrl,
      Date.now(),
    );
    return NextResponse.json({ url: transaction.checkout?.url });
  } catch (error) {
    if (error instanceof PaddleConfigurationError) {
      return NextResponse.json(
        { error: error.message },
        { status: 503 },
      );
    }
    if (error instanceof PaddleApiError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    if (error instanceof PurchaseStoreConfigurationError) {
      return NextResponse.json(
        { error: error.message },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { error: "Secure checkout could not be started." },
      { status: 503 },
    );
  }
}
