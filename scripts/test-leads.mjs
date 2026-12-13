/**
 * Local end-to-end check for the licensing form.
 * Starts `wrangler dev`, stores a lead in local D1, and runs the follow-up cron.
 *
 *   node scripts/test-leads.mjs
 */
import { spawn } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";

const port = 8791;
const base = `http://127.0.0.1:${port}`;
const persist = ".wrangler/test-state";
const day = 24 * 60 * 60 * 1000;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function ensureToken() {
  if (!existsSync(".dev.vars")) {
    writeFileSync(".dev.vars", "ADMIN_TOKEN=local-dev-token-not-for-production\n");
  }
  const text = readFileSync(".dev.vars", "utf8");
  const match = text.match(/^ADMIN_TOKEN=(.*)$/m);
  const token = match?.[1]?.trim() ?? "";
  if (!token) throw new Error("ADMIN_TOKEN is missing from .dev.vars");
  return token;
}

function lead(email, extra = {}) {
  return {
    name: "Ana García",
    company: "Finca Demo",
    email,
    phone: "+34 600 000 000",
    country: "España",
    hectares: 12.5,
    party_type: "productor",
    variety: "Granada Supreme",
    message: "Quiero plantar Supreme",
    language: "es",
    consent: true,
    company_website: "",
    ...extra,
  };
}

async function postLead(body) {
  const res = await fetch(`${base}/api/leads`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

async function listLeads(token, status) {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  const res = await fetch(`${base}/api/leads${query}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
  });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

function findLead(data, email) {
  return (data.leads ?? []).find((row) => row.email === email);
}

async function runCron(offsetMs) {
  const time = Date.now() + offsetMs;
  const cron = encodeURIComponent("0 7 * * *");
  const res = await fetch(`${base}/cdn-cgi/local/scheduled?cron=${cron}&time=${time}`);
  const text = await res.text();
  if (!res.ok) throw new Error(`Cron trigger failed (${res.status}): ${text.slice(0, 400)}`);
}

function startServer() {
  const child = spawn(
    "npx",
    [
      "wrangler",
      "dev",
      "--local",
      "--port",
      String(port),
      "--ip",
      "127.0.0.1",
      "--persist-to",
      persist,
      "--test-scheduled",
      "--show-interactive-dev-session",
      "false",
    ],
    {
      detached: true,
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, WRANGLER_SEND_METRICS: "false", CI: "1" },
    },
  );
  let log = "";
  const append = (chunk) => {
    log += chunk.toString();
    if (log.length > 80_000) log = log.slice(-80_000);
  };
  child.stdout.on("data", append);
  child.stderr.on("data", append);
  return { child, get log() { return log; } };
}

async function waitUntilReady(session) {
  const started = Date.now();
  while (Date.now() - started < 90_000) {
    if (session.child.exitCode != null) {
      throw new Error(`wrangler dev exited early:\n${session.log}`);
    }
    try {
      const res = await fetch(`${base}/`);
      if (res.ok) return;
    } catch {
      // Server is still booting.
    }
    await sleep(400);
  }
  throw new Error(`wrangler dev did not become ready:\n${session.log}`);
}

function stopServer(child) {
  if (!child.pid || child.exitCode != null) return;
  try {
    process.kill(-child.pid, "SIGTERM");
  } catch {
    child.kill("SIGTERM");
  }
}

async function queryEmailLog() {
  const child = spawn(
    "npx",
    [
      "wrangler",
      "d1",
      "execute",
      "fertviher-leads",
      "--local",
      "--persist-to",
      persist,
      "--json",
      "--command",
      "SELECT kind, to_address, subject, ok FROM email_log ORDER BY created_at",
    ],
    { env: { ...process.env, WRANGLER_SEND_METRICS: "false", CI: "1" } },
  );
  let out = "";
  let err = "";
  child.stdout.on("data", (chunk) => {
    out += chunk.toString();
  });
  child.stderr.on("data", (chunk) => {
    err += chunk.toString();
  });
  const code = await new Promise((resolve) => child.on("close", resolve));
  if (code !== 0) throw new Error(`d1 execute failed (${code}): ${err}\n${out}`);
  const start = out.indexOf("[");
  const parsed = JSON.parse(out.slice(start));
  return parsed[0]?.results ?? [];
}

function runCommand(args) {
  const child = spawn("npx", args, {
    env: { ...process.env, WRANGLER_SEND_METRICS: "false", CI: "1" },
  });
  let out = "";
  child.stdout.on("data", (chunk) => {
    out += chunk.toString();
  });
  child.stderr.on("data", (chunk) => {
    out += chunk.toString();
  });
  return new Promise((resolve, reject) => {
    child.on("close", (code) => {
      if (code === 0) resolve(out);
      else reject(new Error(`${args.join(" ")} failed (${code}):\n${out}`));
    });
  });
}

async function main() {
  const token = ensureToken();
  const stamp = Date.now();
  const grower = `grower-${stamp}@example.com`;
  const spamBot = `spam-${stamp}@example.com`;
  const nursery = `nursery-${stamp}@example.com`;
  const day3Email = `day3-${stamp}@example.com`;
  const lateEmail = `late-${stamp}@example.com`;
  rmSync(persist, { recursive: true, force: true });
  await runCommand([
    "wrangler",
    "d1",
    "migrations",
    "apply",
    "fertviher-leads",
    "--local",
    "--persist-to",
    persist,
    "-y",
  ]);
  const session = startServer();
  try {
    await waitUntilReady(session);
    const home = await fetch(`${base}/`);
    const homeHtml = await home.text();
    assert(home.ok && homeHtml.includes("f-hectares") && homeHtml.includes("Enviar consulta"), "Spanish form is missing");
    const english = await fetch(`${base}/en/`);
    const englishHtml = await english.text();
    assert(english.ok && englishHtml.includes("Hectares of interest") && englishHtml.includes("Send enquiry"), "English form is missing");
    const admin = await fetch(`${base}/admin/`);
    const adminHtml = await admin.text();
    assert(admin.ok && adminHtml.includes("Consultas de licencia"), "Admin page is missing");

    const invalid = await postLead(lead("bad@example.com", { name: "" }));
    assert(invalid.res.status === 400 && invalid.data.fields?.includes("name"), "empty name should be rejected");
    const noConsent = await postLead(lead("noconsent@example.com", { consent: false }));
    assert(noConsent.res.status === 400 && noConsent.data.fields?.includes("consent"), "missing consent should be rejected");

    const spam = await postLead(lead(spamBot, { company_website: "https://spam.example" }));
    assert(spam.res.status === 201 && spam.data.ok === true, "honeypot should look like success");

    const created = await postLead(lead(grower));
    assert(created.res.status === 201 && created.data.ok === true, `lead was not stored: ${JSON.stringify(created.data)}`);
    assert(created.data.confirmation === "sent", `confirmation email was not sent: ${created.data.confirmation}`);
    assert(created.data.notification === "sent", `company notice was not sent: ${created.data.notification}`);

    const anon = await listLeads("", null);
    assert(anon.res.status === 401, "admin list must require the token");
    const listed = await listLeads(token);
    assert(listed.res.ok, "admin list failed");
    assert(!findLead(listed.data, spamBot), "honeypot lead was stored");
    const stored = findLead(listed.data, grower);
    assert(stored && stored.status === "nuevo" && stored.hectares === 12.5 && stored.language === "es", "stored lead fields do not match");
    assert(stored.variety === "Granada Supreme" && stored.party_type === "productor", "variety or party type was not stored");

    const csvRes = await fetch(`${base}/api/leads.csv`, { headers: { Authorization: `Bearer ${token}` } });
    const csvBytes = new Uint8Array(await csvRes.arrayBuffer());
    const csv = new TextDecoder().decode(csvBytes.subarray(3));
    assert(
      csvRes.ok && csvBytes[0] === 0xef && csvBytes[1] === 0xbb && csvBytes[2] === 0xbf && csv.includes(grower),
      `CSV export failed (${csvRes.status}) bytes=${csvBytes.slice(0, 3).join(",")} body=${csv.slice(0, 180)}`,
    );

    const patched = await fetch(`${base}/api/leads/${stored.id}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ status: "contactado" }),
    });
    assert(patched.ok, "status update failed");
    const nuevos = await listLeads(token, "nuevo");
    assert(!findLead(nuevos.data, grower), "contactado lead still listed as nuevo");
    const badStatus = await fetch(`${base}/api/leads/${stored.id}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: "ganado" }),
    });
    assert(badStatus.status === 400, "unknown status should be rejected");

    const duplicate = await postLead(lead(grower, { message: "otra vez" }));
    assert(duplicate.res.status === 429, "duplicate submit should be rate limited");

    const englishLead = await postLead(
      lead(nursery, {
        name: "Sam Green",
        company: "Green Nursery",
        country: "Portugal",
        party_type: "vivero",
        variety: "Granada Black Candy R36",
        language: "en",
        message: "Interested in Black Candy",
      }),
    );
    assert(englishLead.res.status === 201 && englishLead.data.confirmation === "sent", "English confirmation was not sent");
    const englishRow = findLead((await listLeads(token)).data, nursery);
    const closeEnglish = await fetch(`${base}/api/leads/${englishRow.id}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ status: "negociando" }),
    });
    assert(closeEnglish.ok, "could not move the English lead out of nuevo");

    const day3 = await postLead(lead(day3Email, { message: "seguimiento" }));
    assert(day3.res.status === 201, "day-3 lead was not stored");
    await runCron(4 * day);
    const after3 = findLead((await listLeads(token)).data, day3Email);
    assert(after3.followup_3_sent_at && !after3.followup_10_sent_at, "3-day follow-up was not recorded");
    const contacted = findLead((await listLeads(token)).data, grower);
    assert(!contacted.followup_3_sent_at && !contacted.followup_10_sent_at, "follow-up was sent after the lead left nuevo");

    const late = await postLead(lead(lateEmail, { message: "tarde" }));
    assert(late.res.status === 201, "late lead was not stored");
    await runCron(11 * day);
    const lateRow = findLead((await listLeads(token)).data, lateEmail);
    assert(lateRow.followup_3_sent_at && lateRow.followup_10_sent_at, "a 10-day-old nuevo lead should close both follow-up slots");
    const day3Later = findLead((await listLeads(token)).data, day3Email);
    assert(day3Later.followup_10_sent_at, "10-day follow-up was not recorded");
    const stillClosed = findLead((await listLeads(token)).data, grower);
    assert(!stillClosed.followup_3_sent_at, "contactado lead received a follow-up");

    console.log("HTTP checks passed. Stopping the dev server to read the email log.");
  } finally {
    stopServer(session.child);
  }

  await sleep(500);
  const emails = await queryEmailLog();
  const kinds = (to) => emails.filter((row) => row.to_address === to).map((row) => row.kind);
  assert(kinds(grower).includes("confirmation"), "confirmation was not logged");
  assert(kinds("fertvihersp@gmail.com").includes("notify"), "company notice was not sent to fertvihersp@gmail.com");
  assert(kinds(day3Email).includes("followup_3") && kinds(day3Email).includes("followup_10"), "day-3 lead is missing a follow-up email");
  assert(kinds(lateEmail).includes("followup_10") && !kinds(lateEmail).includes("followup_3"), "a late lead should only receive the 10-day note");
  const englishMail = emails.find((row) => row.to_address === nursery && row.kind === "confirmation");
  assert(englishMail && /Black Candy/.test(englishMail.subject) && /enquiry/i.test(englishMail.subject), "English confirmation subject is wrong");
  assert(emails.every((row) => row.ok === 1), "an email send was logged as failed");
  console.log(`Stored ${emails.length} email log rows. Local lead capture works.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
