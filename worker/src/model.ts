export const PARTIES = ["productor", "vivero", "comercializadora", "otro"] as const;
export const VARIETIES = [
  "Granada",
  "Granada Supreme",
  "Granada Black Candy R36",
  "Almendra",
  "Cítricos",
  "Otro",
] as const;
export const STATUSES = ["nuevo", "contactado", "negociando", "licenciado", "descartado"] as const;
export const LANGS = ["es", "en"] as const;

export type PartyType = (typeof PARTIES)[number];
export type Variety = (typeof VARIETIES)[number];
export type LeadStatus = (typeof STATUSES)[number];
export type Lang = (typeof LANGS)[number];

export type AppEnv = Env & {
  /** Set with `wrangler secret put ADMIN_TOKEN`. Local value lives in `.dev.vars`. */
  ADMIN_TOKEN?: string;
};

export interface LeadInput {
  name: string;
  company: string;
  email: string;
  phone: string | null;
  country: string;
  hectares: number;
  party_type: PartyType;
  variety: Variety;
  message: string;
  language: Lang;
}

export interface LeadRow extends LeadInput {
  id: string;
  created_at: string;
  updated_at: string;
  status: LeadStatus;
  followup_3_sent_at: string | null;
  followup_10_sent_at: string | null;
}

export function isParty(value: string): value is PartyType {
  return (PARTIES as readonly string[]).includes(value);
}

export function isVariety(value: string): value is Variety {
  return (VARIETIES as readonly string[]).includes(value);
}

export function isStatus(value: string): value is LeadStatus {
  return (STATUSES as readonly string[]).includes(value);
}

export function isLang(value: string): value is Lang {
  return value === "es" || value === "en";
}
