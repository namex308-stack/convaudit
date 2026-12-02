import { NextResponse } from "next/server";
import { requestAudit, validateAuditUrl } from "@/lib/audit-engine";
import {
  getPaddleTransaction,
  isPaidAuditPurchase,
  PaddleApiError,
  PaddleConfigurationError,
  transactionReportUrl,
} from "@/lib/paddle";
import {
  getPurchaseRecord,
  markOriginalReportGenerated,
  PurchaseStoreConfigurationError,
} from "@/lib/purchase-store";

interface AuditRequest {
  url?: unknown;
  unlockSessionId?: string;
}

export async function POST(req: Request) {
  let body: AuditRequest;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  let url: string;
  let unlockSessionId: string | undefined;

  try {
    url = validateAuditUrl(typeof body.url === "string" ? body.url : "");
    unlockSessionId =
      typeof body.unlockSessionId === "string"
        ? body.unlockSessionId
        : undefined;
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Invalid product page URL.",
      },
      { status: 422 },
    );
  }

  let paidTransactionId: string | null = null;
  let paidReportUrl: string | null = null;
  if (unlockSessionId) {
    if (!/^txn_[a-z\d]{26}$/.test(unlockSessionId)) {
      return NextResponse.json(
        { error: "Invalid Paddle transaction." },
        { status: 400 },
      );
    }
    try {
      const transaction = await getPaddleTransaction(unlockSessionId);
      if (!isPaidAuditPurchase(transaction)) {
        return NextResponse.json(
          { error: "Payment has not been confirmed." },
          { status: 402 },
        );
      }
      const purchase = await getPurchaseRecord(unlockSessionId);
      paidReportUrl = transactionReportUrl(transaction);
      if (
        !purchase ||
        purchase.reportUrl !== paidReportUrl ||
        purchase.reportUrl !== url
      ) {
        return NextResponse.json(
          { error: "The Paddle purchase does not match this product page." },
          { status: 403 },
        );
      }
      if (purchase.originalReportGeneratedAt !== null) {
        return NextResponse.json(
          {
            error:
              "The full report is already saved locally. Use the included re-examination for an updated comparison.",
          },
          { status: 409 },
        );
      }
      paidTransactionId = unlockSessionId;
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
        { error: "Payment could not be verified." },
        { status: 502 },
      );
    }
  }

  const auditResult = await requestAudit(url);
  if ("error" in auditResult) {
    return NextResponse.json(
      { error: auditResult.error },
      { status: auditResult.status },
    );
  }

  const auditPayload = auditResult.payload;
  const paid =
    paidTransactionId !== null && paidReportUrl === auditPayload.url;

  if (paidTransactionId && !paid) {
    return NextResponse.json(
      {
        error:
          "The product page now resolves to a different URL. The paid report was not generated.",
      },
      { status: 409 },
    );
  }

  if (paid && paidTransactionId) {
    let markedGenerated: boolean;
    try {
      markedGenerated = await markOriginalReportGenerated(
        paidTransactionId,
        Date.now(),
      );
    } catch {
      return NextResponse.json(
        { error: "The paid report could not be saved. Please try again." },
        { status: 502 },
      );
    }
    if (!markedGenerated) {
      return NextResponse.json(
        { error: "The full report was already generated for this purchase." },
        { status: 409 },
      );
    }
  }

  if (!paid && Array.isArray(auditPayload.leaks)) {
    auditPayload.leaks = auditPayload.leaks.slice(0, 2);
  }

  return NextResponse.json({
    ...auditPayload,
    reportUnlocked: paid,
  });
}
