import { randomUUID } from "node:crypto";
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
  claimReexamination,
  completeReexamination,
  getPurchaseRecord,
  PurchaseStoreConfigurationError,
  releaseReexaminationClaim,
} from "@/lib/purchase-store";

const REEXAMINATION_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;
const PENDING_LOCK_MS = 2 * 60 * 1000;

export async function POST(request: Request) {
  let body: { sessionId?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid re-examination request." },
      { status: 400 },
    );
  }

  const transactionId =
    body && typeof body === "object" && typeof body.sessionId === "string"
      ? body.sessionId
      : "";
  if (!/^txn_[a-z\d]{26}$/.test(transactionId)) {
    return NextResponse.json(
      { error: "Invalid Paddle transaction." },
      { status: 400 },
    );
  }

  let pendingToken: string | null = null;
  try {
    const transaction = await getPaddleTransaction(transactionId);
    if (!isPaidAuditPurchase(transaction)) {
      return NextResponse.json(
        { error: "Payment has not been confirmed." },
        { status: 402 },
      );
    }

    const purchase = await getPurchaseRecord(transactionId);
    const reportUrl = transactionReportUrl(transaction);
    if (
      !purchase ||
      !reportUrl ||
      purchase.reportUrl !== reportUrl ||
      purchase.originalReportGeneratedAt === null
    ) {
      return NextResponse.json(
        { error: "The original paid report could not be verified." },
        { status: 409 },
      );
    }

    const now = Date.now();
    if (
      now < purchase.purchasedAt ||
      now >= purchase.purchasedAt + REEXAMINATION_WINDOW_MS
    ) {
      return NextResponse.json(
        { error: "The 30-day re-examination period has ended." },
        { status: 410 },
      );
    }

    if (purchase.reexaminationStatus === "used") {
      return NextResponse.json(
        { error: "The included re-examination has already been used." },
        { status: 409 },
      );
    }

    if (
      purchase.reexaminationStatus === "processing" &&
      purchase.reexaminationPendingAt !== null &&
      now - purchase.reexaminationPendingAt < PENDING_LOCK_MS
    ) {
      return NextResponse.json(
        { error: "A re-examination for this purchase is already in progress." },
        { status: 409 },
      );
    }

    let url: string;
    try {
      url = validateAuditUrl(reportUrl);
    } catch (error) {
      return NextResponse.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "The purchased product URL is invalid.",
        },
        { status: 422 },
      );
    }

    const token = randomUUID();
    const claimed = await claimReexamination(
      transactionId,
      now,
      token,
      REEXAMINATION_WINDOW_MS,
      PENDING_LOCK_MS,
    );
    if (!claimed) {
      const currentPurchase = await getPurchaseRecord(transactionId);
      return NextResponse.json(
        {
          error:
            currentPurchase?.reexaminationStatus === "used"
              ? "The included re-examination has already been used."
              : "A re-examination for this purchase is already in progress.",
        },
        { status: 409 },
      );
    }
    pendingToken = token;

    const auditResult = await requestAudit(url);
    if ("error" in auditResult) {
      await releaseReexaminationClaim(transactionId, token);
      pendingToken = null;
      return NextResponse.json(
        { error: auditResult.error },
        { status: auditResult.status },
      );
    }

    if (auditResult.payload.url !== reportUrl) {
      await releaseReexaminationClaim(transactionId, token);
      pendingToken = null;
      return NextResponse.json(
        {
          error:
            "The URL now resolves to a different page. The re-examination was not completed.",
        },
        { status: 409 },
      );
    }

    const reexaminationUsedAt = Date.now();
    const completed = await completeReexamination(
      transactionId,
      token,
      reexaminationUsedAt,
    );
    pendingToken = null;
    if (!completed) {
      return NextResponse.json(
        {
          error:
            "The re-examination could not be confirmed. Please contact support.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      report: {
        ...auditResult.payload,
        reportUnlocked: true,
      },
      reexaminationUsedAt,
    });
  } catch (error) {
    if (pendingToken) {
      try {
        await releaseReexaminationClaim(transactionId, pendingToken);
      } catch {
        return NextResponse.json(
          {
            error:
              "The re-examination could not be completed safely. Please contact support before retrying.",
          },
          { status: 502 },
        );
      }
    }

    if (
      error instanceof PaddleConfigurationError ||
      error instanceof PurchaseStoreConfigurationError
    ) {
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
    return NextResponse.json(
      { error: "The re-examination could not be completed. Please try again." },
      { status: 502 },
    );
  }
}
