import { logEmail } from "./db";
import type { AppEnv, Lang, LeadRow, PartyType } from "./model";

const PARTY_LABEL: Record<Lang, Record<PartyType, string>> = {
  es: {
    productor: "Productor",
    vivero: "Vivero",
    comercializadora: "Comercializadora",
    otro: "Otro",
  },
  en: {
    productor: "Grower",
    vivero: "Nursery",
    comercializadora: "Marketer",
    otro: "Other",
  },
};

const VARIETY_EN: Record<string, string> = {
  Granada: "Pomegranate",
  "Granada Supreme": "Pomegranate Supreme",
  "Granada Black Candy R36": "Pomegranate Black Candy R36",
  Almendra: "Almond",
  "Cítricos": "Citrus",
  Otro: "Other / several",
};

export type EmailKind = "confirmation" | "notify" | "followup_3" | "followup_10";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function formatHa(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  if (Number.isInteger(rounded)) return String(rounded);
  return rounded.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

function varietyLabel(variety: string, language: Lang): string {
  if (language === "es") return variety;
  return VARIETY_EN[variety] ?? variety;
}

function partyLabel(party: PartyType, language: Lang): string {
  return PARTY_LABEL[language][party];
}

function layout(language: Lang, innerHtml: string): string {
  const footer =
    language === "es"
      ? "Fertviher España SL · Elche, Alicante · Este mensaje se refiere a la consulta que enviaste en variedades.fertviher.es."
      : "Fertviher España SL · Elche, Alicante, Spain · This message is about the enquiry you sent at variedades.fertviher.es.";
  return `<!DOCTYPE html><html lang="${language}"><body style="margin:0;background:#f5f8f1;font-family:Arial,sans-serif;color:#182619;">
<div style="max-width:560px;margin:0 auto;padding:24px;">
  <div style="background:#142a18;color:#eef4ea;padding:18px 22px;border-radius:16px 16px 0 0;font-weight:700;">Fertviher Variedades</div>
  <div style="background:#ffffff;padding:22px;border:1px solid #d9e2d2;border-top:0;border-radius:0 0 16px 16px;line-height:1.5;">
    ${innerHtml}
    <p style="color:#5a6a5c;font-size:13px;margin:28px 0 0;">${escapeHtml(footer)}</p>
  </div>
</div></body></html>`;
}

interface Rendered {
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}

function summaryLines(lead: LeadRow, language: Lang): { text: string[]; html: string } {
  const variety = varietyLabel(lead.variety, language);
  const party = partyLabel(lead.party_type, language);
  const ha = formatHa(lead.hectares);
  const pairs: [string, string][] =
    language === "es"
      ? [
          ["Variedad", variety],
          ["Tipo de interesado", party],
          ["Empresa", lead.company],
          ["País", lead.country],
          ["Hectáreas de interés", `${ha} ha`],
        ]
      : [
          ["Variety", variety],
          ["Interested party", party],
          ["Company", lead.company],
          ["Country", lead.country],
          ["Hectares of interest", `${ha} ha`],
        ];
  if (lead.phone) pairs.push([language === "es" ? "Teléfono" : "Phone", lead.phone]);
  if (lead.message) pairs.push([language === "es" ? "Mensaje" : "Message", lead.message]);
  const text = pairs.map(([label, value]) => `- ${label}: ${value}`);
  const html = `<ul style="padding-left:18px;">${pairs
    .map(
      ([label, value]) =>
        `<li><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</li>`,
    )
    .join("")}</ul>`;
  return { text, html };
}

export function renderEmail(env: AppEnv, lead: LeadRow, kind: EmailKind): Rendered | null {
  const notify = env.LEAD_NOTIFY_EMAIL.trim();
  const varietyEs = lead.variety;
  const variety = varietyLabel(lead.variety, lead.language);
  const summary = summaryLines(lead, kind === "notify" ? "es" : lead.language);

  if (kind === "notify") {
    if (!notify) return null;
    const subject = `Nueva consulta de licencia — ${lead.name} — ${varietyEs}`;
    const text = [
      `Nueva consulta de licencia en ${env.SITE_URL}.`,
      "",
      `Nombre: ${lead.name}`,
      `Correo: ${lead.email}`,
      `Idioma de la web: ${lead.language}`,
      `Estado: nuevo`,
      ...summary.text,
      "",
      `Responde a este correo para escribir directamente a ${lead.name}.`,
      `Para cambiar el estado (contactado, negociando, licenciado, descartado): ${env.SITE_URL}/admin`,
      "Mientras el estado siga en «nuevo», el sistema enviará un seguimiento al interesado a los 3 y a los 10 días.",
    ].join("\n");
    const html = layout(
      "es",
      `<p>Nueva consulta de licencia.</p>
       <p><strong>Nombre:</strong> ${escapeHtml(lead.name)}<br>
       <strong>Correo:</strong> ${escapeHtml(lead.email)}<br>
       <strong>Idioma de la web:</strong> ${escapeHtml(lead.language)}<br>
       <strong>Estado:</strong> nuevo</p>
       ${summary.html}
       <p>Responde a este correo para escribir directamente a ${escapeHtml(lead.name)}.</p>
       <p>Actualiza el estado en <a href="${escapeHtml(env.SITE_URL)}/admin">${escapeHtml(env.SITE_URL)}/admin</a>. Mientras siga en «nuevo», se enviará un seguimiento a los 3 y a los 10 días.</p>`,
    );
    return { to: notify, replyTo: lead.email, subject, text, html };
  }

  const language = lead.language;
  const contact = notify || "fertviher.es";
  const lines = summary.text.join("\n");

  if (kind === "confirmation") {
    const subject =
      language === "es"
        ? `Hemos recibido tu consulta sobre ${variety}`
        : `We have received your enquiry about ${variety}`;
    const text =
      language === "es"
        ? [
            `Hola ${lead.name},`,
            "",
            "Gracias por escribir a Fertviher España SL. Hemos registrado tu consulta de licencia:",
            "",
            lines,
            "",
            "Próximos pasos: revisaremos la consulta y te contactaremos para comentarte la disponibilidad de planta, las condiciones de la licencia y el acompañamiento técnico durante la implantación.",
            "Si la consulta sigue abierta, te escribiremos de nuevo a los pocos días.",
            "",
            `Si prefieres hablar antes, responde a este correo o escribe a ${contact}. También puedes llamar al +34 606 04 91 69 o escribir por Instagram a @fertviher.`,
          ].join("\n")
        : [
            `Hello ${lead.name},`,
            "",
            "Thank you for writing to Fertviher España SL. We have registered your licensing enquiry:",
            "",
            lines,
            "",
            "Next steps: we will review the enquiry and contact you about plant availability, licence terms and technical support during planting.",
            "If the enquiry is still open, we will write again in a few days.",
            "",
            `If you would rather talk sooner, reply to this email or write to ${contact}. You can also call +34 606 04 91 69 or message @fertviher on Instagram.`,
          ].join("\n");
    const html = layout(
      language,
      language === "es"
        ? `<p>Hola ${escapeHtml(lead.name)},</p>
           <p>Gracias por escribir a Fertviher España SL. Hemos registrado tu consulta de licencia:</p>
           ${summary.html}
           <p>Próximos pasos: revisaremos la consulta y te contactaremos para comentarte la disponibilidad de planta, las condiciones de la licencia y el acompañamiento técnico durante la implantación. Si la consulta sigue abierta, te escribiremos de nuevo a los pocos días.</p>
           <p>Si prefieres hablar antes, responde a este correo o escribe a ${escapeHtml(contact)}. También puedes llamar al +34 606 04 91 69 o escribir por Instagram a @fertviher.</p>`
        : `<p>Hello ${escapeHtml(lead.name)},</p>
           <p>Thank you for writing to Fertviher España SL. We have registered your licensing enquiry:</p>
           ${summary.html}
           <p>Next steps: we will review the enquiry and contact you about plant availability, licence terms and technical support during planting. If the enquiry is still open, we will write again in a few days.</p>
           <p>If you would rather talk sooner, reply to this email or write to ${escapeHtml(contact)}. You can also call +34 606 04 91 69 or message @fertviher on Instagram.</p>`,
    );
    return { to: lead.email, replyTo: notify || undefined, subject, text, html };
  }

  if (kind === "followup_3") {
    const subject =
      language === "es"
        ? `Seguimos con tu consulta sobre ${variety}`
        : `Following up on your enquiry about ${variety}`;
    const text =
      language === "es"
        ? [
            `Hola ${lead.name},`,
            "",
            `Hace unos días nos escribiste por la licencia de ${variety} (${formatHa(lead.hectares)} ha, ${lead.country}). La consulta sigue abierta.`,
            "Si quieres, responde a este correo y concretamos una llamada para ver condiciones y disponibilidad de planta.",
            "Si ya no te interesa, responde y lo dejamos cerrado.",
          ].join("\n")
        : [
            `Hello ${lead.name},`,
            "",
            `A few days ago you wrote to us about a licence for ${variety} (${formatHa(lead.hectares)} ha, ${lead.country}). The enquiry is still open.`,
            "If you would like to continue, reply to this email and we will arrange a call about terms and plant availability.",
            "If you are no longer interested, reply and we will close it.",
          ].join("\n");
    const html = layout(language, `<p>${escapeHtml(text).replaceAll("\n", "<br>")}</p>`);
    return { to: lead.email, replyTo: notify || undefined, subject, text, html };
  }

  const subject =
    language === "es"
      ? `Tu consulta sobre ${variety} sigue abierta`
      : `Your enquiry about ${variety} is still open`;
  const text =
    language === "es"
      ? [
          `Hola ${lead.name},`,
          "",
          `Han pasado diez días y no hemos cerrado tu consulta sobre ${variety}.`,
          "Si quieres seguir, responde a este correo y te proponemos los siguientes pasos de la licencia.",
          "Si el momento no es el adecuado, dinoslo y archivamos la consulta.",
        ].join("\n")
      : [
          `Hello ${lead.name},`,
          "",
          `Ten days have passed and your enquiry about ${variety} is still open.`,
          "If you want to continue, reply to this email and we will set out the next steps for the licence.",
          "If this is not the right time, tell us and we will file the enquiry.",
        ].join("\n");
  const html = layout(language, `<p>${escapeHtml(text).replaceAll("\n", "<br>")}</p>`);
  return { to: lead.email, replyTo: notify || undefined, subject, text, html };
}

export async function deliver(
  env: AppEnv,
  lead: LeadRow,
  kind: EmailKind,
): Promise<"sent" | "failed" | "skipped"> {
  const rendered = renderEmail(env, lead, kind);
  if (!rendered) {
    await logEmail(env, {
      leadId: lead.id,
      kind,
      to: "",
      subject: kind,
      ok: false,
      error: "missing_recipient",
    });
    return "skipped";
  }
  const fromEmail = env.EMAIL_FROM.trim();
  const fromName = env.EMAIL_FROM_NAME.trim() || "Fertviher Variedades";
  if (!fromEmail) {
    await logEmail(env, {
      leadId: lead.id,
      kind,
      to: rendered.to,
      subject: rendered.subject,
      ok: false,
      error: "missing_from",
    });
    return "skipped";
  }
  try {
    await env.EMAIL.send({
      to: rendered.to,
      from: { email: fromEmail, name: fromName },
      ...(rendered.replyTo ? { replyTo: rendered.replyTo } : {}),
      subject: rendered.subject,
      text: rendered.text,
      html: rendered.html,
    });
    await logEmail(env, {
      leadId: lead.id,
      kind,
      to: rendered.to,
      subject: rendered.subject,
      ok: true,
      error: null,
    });
    console.log(JSON.stringify({ event: "email_sent", kind, leadId: lead.id }));
    return "sent";
  } catch (err) {
    const message = err instanceof Error ? err.message : "send_failed";
    console.error(JSON.stringify({ event: "email_failed", kind, leadId: lead.id, error: message }));
    await logEmail(env, {
      leadId: lead.id,
      kind,
      to: rendered.to,
      subject: rendered.subject,
      ok: false,
      error: message.slice(0, 500),
    });
    return "failed";
  }
}
