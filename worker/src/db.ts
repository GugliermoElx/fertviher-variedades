import type { LeadInput, LeadRow, LeadStatus, AppEnv } from "./model";

export function sqlNow(date = new Date()): string {
  return date.toISOString().slice(0, 19).replace("T", " ");
}

export async function recentDuplicate(env: AppEnv, email: string): Promise<boolean> {
  const row = await env.DB.prepare(
    "SELECT id FROM leads WHERE email = ? AND created_at >= datetime('now', '-2 minutes') LIMIT 1",
  )
    .bind(email)
    .first<{ id: string }>();
  return row != null;
}

export async function insertLead(env: AppEnv, lead: LeadInput): Promise<LeadRow> {
  const id = crypto.randomUUID();
  const now = sqlNow();
  await env.DB.prepare(
    `INSERT INTO leads (
      id, created_at, updated_at, name, company, email, phone, country,
      hectares, party_type, variety, message, language, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'nuevo')`,
  )
    .bind(
      id,
      now,
      now,
      lead.name,
      lead.company,
      lead.email,
      lead.phone,
      lead.country,
      lead.hectares,
      lead.party_type,
      lead.variety,
      lead.message,
      lead.language,
    )
    .run();
  return {
    ...lead,
    id,
    created_at: now,
    updated_at: now,
    status: "nuevo",
    followup_3_sent_at: null,
    followup_10_sent_at: null,
  };
}

export async function listLeads(env: AppEnv, status: LeadStatus | null): Promise<LeadRow[]> {
  const query = status
    ? env.DB.prepare("SELECT * FROM leads WHERE status = ? ORDER BY created_at DESC LIMIT 500").bind(status)
    : env.DB.prepare("SELECT * FROM leads ORDER BY created_at DESC LIMIT 500");
  const result = await query.all<LeadRow>();
  return result.results;
}

export async function updateStatus(env: AppEnv, id: string, status: LeadStatus): Promise<boolean> {
  const result = await env.DB.prepare("UPDATE leads SET status = ?, updated_at = ? WHERE id = ?")
    .bind(status, sqlNow(), id)
    .run();
  return result.meta.changes > 0;
}

export async function leadsDueForFollowup(env: AppEnv, nowMs: number): Promise<LeadRow[]> {
  const now = new Date(nowMs);
  const day = 24 * 60 * 60 * 1000;
  const cutoff3 = sqlNow(new Date(now.getTime() - 3 * day));
  const cutoff10 = sqlNow(new Date(now.getTime() - 10 * day));
  const cutoffOld = sqlNow(new Date(now.getTime() - 30 * day));
  const result = await env.DB.prepare(
    `SELECT * FROM leads
     WHERE status = 'nuevo'
       AND created_at <= ?
       AND created_at >= ?
       AND (
         followup_3_sent_at IS NULL
         OR (followup_10_sent_at IS NULL AND created_at <= ?)
       )
     ORDER BY created_at ASC
     LIMIT 50`,
  )
    .bind(cutoff3, cutoffOld, cutoff10)
    .all<LeadRow>();
  return result.results;
}

export function dueFlags(lead: LeadRow, nowMs: number): { day3: boolean; day10: boolean } {
  const day = 24 * 60 * 60 * 1000;
  const cutoff3 = sqlNow(new Date(nowMs - 3 * day));
  const cutoff10 = sqlNow(new Date(nowMs - 10 * day));
  return {
    day3: lead.followup_3_sent_at == null && lead.created_at <= cutoff3,
    day10: lead.followup_10_sent_at == null && lead.created_at <= cutoff10,
  };
}

/** Close a follow-up slot after the email for that slot has been sent. */
export async function markFollowup(env: AppEnv, id: string, which: "3" | "10" | "both"): Promise<void> {
  const now = sqlNow();
  if (which === "3") {
    await env.DB.prepare(
      "UPDATE leads SET followup_3_sent_at = ?, updated_at = ? WHERE id = ? AND followup_3_sent_at IS NULL",
    )
      .bind(now, now, id)
      .run();
    return;
  }
  if (which === "10") {
    await env.DB.prepare(
      "UPDATE leads SET followup_10_sent_at = ?, updated_at = ? WHERE id = ? AND followup_10_sent_at IS NULL",
    )
      .bind(now, now, id)
      .run();
    return;
  }
  await env.DB.prepare(
    `UPDATE leads SET
       followup_3_sent_at = COALESCE(followup_3_sent_at, ?),
       followup_10_sent_at = COALESCE(followup_10_sent_at, ?),
       updated_at = ?
     WHERE id = ?`,
  )
    .bind(now, now, now, id)
    .run();
}

export async function logEmail(
  env: AppEnv,
  entry: { leadId: string | null; kind: string; to: string; subject: string; ok: boolean; error: string | null },
): Promise<void> {
  try {
    await env.DB.prepare(
      `INSERT INTO email_log (id, lead_id, kind, to_address, subject, ok, error, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        crypto.randomUUID(),
        entry.leadId,
        entry.kind,
        entry.to,
        entry.subject,
        entry.ok ? 1 : 0,
        entry.error,
        sqlNow(),
      )
      .run();
  } catch (err) {
    console.error(
      JSON.stringify({
        event: "email_log_failed",
        kind: entry.kind,
        leadId: entry.leadId,
        error: err instanceof Error ? err.message : "error",
      }),
    );
  }
}
