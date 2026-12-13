import { adminAccess } from "./auth";
import { insertLead, listLeads, recentDuplicate, updateStatus } from "./db";
import { runFollowUps } from "./followups";
import { isJsonRequest, json, originAllowed, readJson } from "./http";
import { deliver } from "./mail";
import { isStatus, type AppEnv, type LeadRow, type LeadStatus } from "./model";
import { parseLead, parseStatus } from "./validate";

const LEAD_ID = /^\/api\/leads\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

function routePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}

async function requireAdmin(request: Request, env: AppEnv): Promise<Response | null> {
  const access = await adminAccess(request, env);
  if (access === "ok") return null;
  if (access === "unconfigured") return json({ ok: false, error: "admin_not_configured" }, 503);
  return json({ ok: false, error: "unauthorized" }, 401);
}

function csvCell(value: string): string {
  let safe = value.replaceAll('"', '""');
  if (/^[=+\-@\t\r]/.test(safe)) safe = `'${safe}`;
  return `"${safe}"`;
}

function leadsCsv(leads: LeadRow[]): Uint8Array {
  const headers = [
    "id",
    "created_at",
    "updated_at",
    "status",
    "name",
    "company",
    "email",
    "phone",
    "country",
    "hectares",
    "party_type",
    "variety",
    "language",
    "message",
    "followup_3_sent_at",
    "followup_10_sent_at",
  ];
  const lines = [headers.join(",")];
  for (const lead of leads) {
    const values = [
      lead.id,
      lead.created_at,
      lead.updated_at,
      lead.status,
      lead.name,
      lead.company,
      lead.email,
      lead.phone ?? "",
      lead.country,
      String(lead.hectares),
      lead.party_type,
      lead.variety,
      lead.language,
      lead.message,
      lead.followup_3_sent_at ?? "",
      lead.followup_10_sent_at ?? "",
    ];
    lines.push(values.map((value) => csvCell(value)).join(","));
  }
  const text = `${lines.join("\r\n")}\r\n`;
  const encoded = new TextEncoder().encode(text);
  // Excel on Windows only treats the file as UTF-8 when the BOM is present.
  const body = new Uint8Array(3 + encoded.length);
  body.set([0xef, 0xbb, 0xbf], 0);
  body.set(encoded, 3);
  return body;
}

async function createLead(request: Request, env: AppEnv): Promise<Response> {
  if (!originAllowed(request)) return json({ ok: false, error: "forbidden" }, 403);
  if (!isJsonRequest(request)) return json({ ok: false, error: "invalid_json" }, 400);
  const body = await readJson(request);
  if (!body.ok) return body.response;
  const parsed = parseLead(body.value);
  if (!parsed.ok) return json({ ok: false, error: "validation", fields: parsed.fields }, 400);
  if (parsed.spam) {
    console.log(JSON.stringify({ event: "lead_spam_discarded" }));
    return json({ ok: true, id: crypto.randomUUID(), confirmation: "sent" }, 201);
  }
  if (await recentDuplicate(env, parsed.lead.email)) {
    return json({ ok: false, error: "rate_limited" }, 429);
  }
  const lead = await insertLead(env, parsed.lead);
  console.log(JSON.stringify({ event: "lead_created", id: lead.id, variety: lead.variety, language: lead.language }));
  const confirmation = await deliver(env, lead, "confirmation");
  const notification = await deliver(env, lead, "notify");
  return json({ ok: true, id: lead.id, confirmation, notification }, 201);
}

async function handleApi(request: Request, env: AppEnv): Promise<Response> {
  const url = new URL(request.url);
  const path = routePath(url.pathname);

  if (path === "/api/leads" && request.method === "POST") return createLead(request, env);

  if (path === "/api/leads" && request.method === "GET") {
    const denied = await requireAdmin(request, env);
    if (denied) return denied;
    const statusParam = url.searchParams.get("status");
    let status: LeadStatus | null = null;
    if (statusParam) {
      if (!isStatus(statusParam)) return json({ ok: false, error: "validation", fields: ["status"] }, 400);
      status = statusParam;
    }
    const leads = await listLeads(env, status);
    return json({ ok: true, leads });
  }

  if (path === "/api/leads.csv" && request.method === "GET") {
    const denied = await requireAdmin(request, env);
    if (denied) return denied;
    const leads = await listLeads(env, null);
    return new Response(leadsCsv(leads), {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": 'attachment; filename="leads.csv"',
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
      },
    });
  }

  const idMatch = LEAD_ID.exec(path);
  if (idMatch && request.method === "PATCH") {
    if (!originAllowed(request)) return json({ ok: false, error: "forbidden" }, 403);
    const denied = await requireAdmin(request, env);
    if (denied) return denied;
    if (!isJsonRequest(request)) return json({ ok: false, error: "invalid_json" }, 400);
    const body = await readJson(request);
    if (!body.ok) return body.response;
    const status = parseStatus(body.value);
    if (!status || !isStatus(status)) return json({ ok: false, error: "validation", fields: ["status"] }, 400);
    const updated = await updateStatus(env, idMatch[1], status);
    if (!updated) return json({ ok: false, error: "not_found" }, 404);
    console.log(JSON.stringify({ event: "lead_status", id: idMatch[1], status }));
    return json({ ok: true, id: idMatch[1], status });
  }

  if (path.startsWith("/api/")) return json({ ok: false, error: "not_found" }, 404);
  return json({ ok: false, error: "not_found" }, 404);
}

export default {
  async fetch(request: Request, env: AppEnv): Promise<Response> {
    const path = routePath(new URL(request.url).pathname);
    if (!path.startsWith("/api/")) return env.ASSETS.fetch(request);
    try {
      return await handleApi(request, env);
    } catch (err) {
      console.error(
        JSON.stringify({
          event: "request_failed",
          error: err instanceof Error ? err.message : "error",
        }),
      );
      return json({ ok: false, error: "server" }, 500);
    }
  },

  async scheduled(controller: ScheduledController, env: AppEnv, ctx: ExecutionContext): Promise<void> {
    const work = runFollowUps(env, controller.scheduledTime).catch((err: unknown) => {
      console.error(
        JSON.stringify({
          event: "followups_failed",
          error: err instanceof Error ? err.message : "error",
        }),
      );
      throw err;
    });
    ctx.waitUntil(work);
    await work;
  },
} satisfies ExportedHandler<AppEnv>;
