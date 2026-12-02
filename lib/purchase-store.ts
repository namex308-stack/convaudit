import { Pool } from "pg";

export class PurchaseStoreConfigurationError extends Error {}

interface PurchaseRow {
  transaction_id: string;
  report_url: string;
  purchased_at: string | number;
  original_report_generated_at: string | number | null;
  reexamination_status: "available" | "processing" | "used";
  reexamination_pending_at: string | number | null;
  reexamination_pending_token: string | null;
  reexamination_used_at: string | number | null;
}

export interface PurchaseRecord {
  transactionId: string;
  reportUrl: string;
  purchasedAt: number;
  originalReportGeneratedAt: number | null;
  reexaminationStatus: PurchaseRow["reexamination_status"];
  reexaminationPendingAt: number | null;
  reexaminationPendingToken: string | null;
  reexaminationUsedAt: number | null;
}

const globalPool = globalThis as typeof globalThis & {
  convauditPostgresPool?: Pool;
};

function pool(): Pool {
  const connectionString = process.env.SUPABASE_DB_URL?.trim();
  if (!connectionString) {
    throw new PurchaseStoreConfigurationError(
      "Supabase Postgres is not configured.",
    );
  }

  if (!globalPool.convauditPostgresPool) {
    globalPool.convauditPostgresPool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: true },
      max: 5,
    });
  }
  return globalPool.convauditPostgresPool;
}

function toNumber(value: string | number | null): number | null {
  return value === null ? null : Number(value);
}

function fromRow(row: PurchaseRow): PurchaseRecord {
  return {
    transactionId: row.transaction_id,
    reportUrl: row.report_url,
    purchasedAt: Number(row.purchased_at),
    originalReportGeneratedAt: toNumber(row.original_report_generated_at),
    reexaminationStatus: row.reexamination_status,
    reexaminationPendingAt: toNumber(row.reexamination_pending_at),
    reexaminationPendingToken: row.reexamination_pending_token,
    reexaminationUsedAt: toNumber(row.reexamination_used_at),
  };
}

export async function createPurchaseRecord(
  transactionId: string,
  reportUrl: string,
  purchasedAt: number,
): Promise<void> {
  await pool().query(
    `INSERT INTO public.paddle_audit_purchases
       (transaction_id, report_url, purchased_at)
     VALUES ($1, $2, $3)`,
    [transactionId, reportUrl, purchasedAt],
  );
}

export async function getPurchaseRecord(
  transactionId: string,
): Promise<PurchaseRecord | null> {
  const result = await pool().query<PurchaseRow>(
    `SELECT transaction_id, report_url, purchased_at,
            original_report_generated_at, reexamination_status,
            reexamination_pending_at, reexamination_pending_token,
            reexamination_used_at
       FROM public.paddle_audit_purchases
      WHERE transaction_id = $1`,
    [transactionId],
  );
  return result.rows[0] ? fromRow(result.rows[0]) : null;
}

export async function markOriginalReportGenerated(
  transactionId: string,
  generatedAt: number,
): Promise<boolean> {
  const result = await pool().query(
    `UPDATE public.paddle_audit_purchases
        SET original_report_generated_at = $2
      WHERE transaction_id = $1
        AND original_report_generated_at IS NULL`,
    [transactionId, generatedAt],
  );
  return result.rowCount === 1;
}

export async function claimReexamination(
  transactionId: string,
  now: number,
  token: string,
  windowMs: number,
  lockMs: number,
): Promise<boolean> {
  const result = await pool().query(
    `UPDATE public.paddle_audit_purchases
        SET reexamination_status = 'processing',
            reexamination_pending_at = $2,
            reexamination_pending_token = $3
      WHERE transaction_id = $1
        AND reexamination_used_at IS NULL
        AND original_report_generated_at IS NOT NULL
        AND purchased_at <= $2
        AND purchased_at > $2 - $4
        AND (
          reexamination_status = 'available'
          OR (
            reexamination_status = 'processing'
            AND reexamination_pending_at < $2 - $5
          )
        )`,
    [transactionId, now, token, windowMs, lockMs],
  );
  return result.rowCount === 1;
}

export async function releaseReexaminationClaim(
  transactionId: string,
  token: string,
): Promise<void> {
  await pool().query(
    `UPDATE public.paddle_audit_purchases
        SET reexamination_status = 'available',
            reexamination_pending_at = NULL,
            reexamination_pending_token = NULL
      WHERE transaction_id = $1
        AND reexamination_status = 'processing'
        AND reexamination_pending_token = $2`,
    [transactionId, token],
  );
}

export async function completeReexamination(
  transactionId: string,
  token: string,
  usedAt: number,
): Promise<boolean> {
  const result = await pool().query(
    `UPDATE public.paddle_audit_purchases
        SET reexamination_status = 'used',
            reexamination_used_at = $3,
            reexamination_pending_at = NULL,
            reexamination_pending_token = NULL
      WHERE transaction_id = $1
        AND reexamination_status = 'processing'
        AND reexamination_pending_token = $2
        AND reexamination_used_at IS NULL`,
    [transactionId, token, usedAt],
  );
  return result.rowCount === 1;
}
