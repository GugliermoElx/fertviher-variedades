import { isLang, isParty, isVariety, type LeadInput } from "./model";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9+().\-\s]+$/;

function text(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();
}

export type ParseResult =
  | { ok: true; spam: true }
  | { ok: true; spam: false; lead: LeadInput }
  | { ok: false; fields: string[] };

export function parseLead(body: unknown): ParseResult {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, fields: ["body"] };
  }
  const record = body as Record<string, unknown>;
  const website = record.company_website;
  if (typeof website === "string" ? website.trim() !== "" : website != null && website !== false) {
    return { ok: true, spam: true };
  }

  const fields: string[] = [];
  const name = text(record.name);
  const company = text(record.company);
  const email = text(record.email).toLowerCase();
  const country = text(record.country);
  const message = text(record.message);
  const party = text(record.party_type);
  const variety = text(record.variety);
  const language = text(record.language);
  const phoneRaw = record.phone;

  if (name.length < 1 || name.length > 120) fields.push("name");
  if (company.length < 1 || company.length > 160) fields.push("company");
  if (email.length < 3 || email.length > 200 || !EMAIL.test(email)) fields.push("email");
  if (country.length < 2 || country.length > 80) fields.push("country");
  if (message.length > 4000) fields.push("message");
  if (!isParty(party)) fields.push("party_type");
  if (!isVariety(variety)) fields.push("variety");
  if (!isLang(language)) fields.push("language");

  let phone: string | null = null;
  if (phoneRaw == null || phoneRaw === "") {
    phone = null;
  } else if (typeof phoneRaw !== "string") {
    fields.push("phone");
  } else {
    const trimmed = phoneRaw.trim();
    if (trimmed === "") phone = null;
    else if (trimmed.length > 40 || !PHONE.test(trimmed)) fields.push("phone");
    else phone = trimmed;
  }

  const hectaresInput = record.hectares;
  const hectares =
    typeof hectaresInput === "number"
      ? hectaresInput
      : typeof hectaresInput === "string" && hectaresInput.trim() !== ""
        ? Number(hectaresInput)
        : Number.NaN;
  if (!Number.isFinite(hectares) || hectares < 0 || hectares > 100_000) fields.push("hectares");

  const consent = record.consent;
  const consented = consent === true || consent === "yes" || consent === "on";
  if (!consented) fields.push("consent");

  if (fields.length > 0) return { ok: false, fields };

  return {
    ok: true,
    spam: false,
    lead: {
      name,
      company,
      email,
      phone,
      country,
      hectares: Math.round(hectares * 100) / 100,
      party_type: party as LeadInput["party_type"],
      variety: variety as LeadInput["variety"],
      message,
      language: language as LeadInput["language"],
    },
  };
}

export function parseStatus(body: unknown): string | null {
  if (body === null || typeof body !== "object" || Array.isArray(body)) return null;
  const status = (body as Record<string, unknown>).status;
  return typeof status === "string" ? status : null;
}
