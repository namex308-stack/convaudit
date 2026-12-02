import { NextResponse } from "next/server";
import {
  getPaddleTransaction,
  isPaidAuditPurchase,
  PaddleApiError,
  PaddleConfigurationError,
  transactionReportUrl,
} from "@/lib/paddle";
import {
  getPurchaseRecord,
  PurchaseStoreConfigurationError,
} from "@/lib/purchase-store";

export async function GET(req: Request) {
  const transactionId = new URL(req.url).searchParams.get("session_id");
  if (!transactionId || !/^txn_[a-z\d]{26}$/.test(transactionId)) {
    return NextResponse.json(
      { error: "Invalid Paddle transaction." },
      { status: 400 },
    );
  }

  try {
    const transaction = await getPaddleTransaction(transactionId);
    if (!isPaidAuditPurchase(transaction)) {
      return NextResponse.json(
        { error: "Payment has not been confirmed." },
        { status: 402 },
      );
    }

    const purchase = await getPurchaseRecord(transactionId);
    if (
      !purchase ||
      purchase.reportUrl !== transactionReportUrl(transaction)
    ) {
      return NextResponse.json(
        { error: "The Paddle purchase could not be matched to this report." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      paid: true,
      reportUrl: purchase.reportUrl,
      purchasedAt: purchase.purchasedAt,
      originalReportGeneratedAt: purchase.originalReportGeneratedAt,
      reexaminationStatus: purchase.reexaminationStatus,
      reexaminationUsedAt: purchase.reexaminationUsedAt,
    });
  } catch (error) {
    if (error instanceof PaddleConfigurationError ||
        error instanceof PurchaseStoreConfigurationError) {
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
      { error: "Payment could not be verified." },
      { status: 502 },
    );
  }
}
