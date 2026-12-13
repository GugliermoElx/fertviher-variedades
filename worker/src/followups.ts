import { dueFlags, leadsDueForFollowup, markFollowup } from "./db";
import { deliver } from "./mail";
import type { AppEnv } from "./model";

/**
 * Send the 3-day and 10-day notes for leads that are still `nuevo`.
 * A lead that is already 10 days old when the job first sees it gets only the
 * 10-day note; the 3-day slot is closed so it is not sent later.
 * Leads older than 30 days are left alone.
 */
export async function runFollowUps(env: AppEnv, nowMs: number): Promise<{ sent: number; failed: number }> {
  const leads = await leadsDueForFollowup(env, nowMs);
  let sent = 0;
  let failed = 0;
  for (const lead of leads) {
    const due = dueFlags(lead, nowMs);
    if (due.day10) {
      const result = await deliver(env, lead, "followup_10");
      if (result === "sent") {
        await markFollowup(env, lead.id, due.day3 ? "both" : "10");
        sent += 1;
      } else {
        failed += 1;
      }
      continue;
    }
    if (due.day3) {
      const result = await deliver(env, lead, "followup_3");
      if (result === "sent") {
        await markFollowup(env, lead.id, "3");
        sent += 1;
      } else {
        failed += 1;
      }
    }
  }
  console.log(JSON.stringify({ event: "followups", sent, failed, checked: leads.length }));
  return { sent, failed };
}
