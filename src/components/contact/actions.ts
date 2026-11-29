"use server";

import { headers } from "next/headers";
import { FIELDS, validateContact, type ContactState, type ContactValues } from "./contact-schema";

const RESEND_URL = "https://api.resend.com/emails";
const TO = process.env.CONTACT_TO_EMAIL ?? "pedro.oliveira@monteirodev.com";
// Sent through the Resend account that owns imgringo.dev (verified sender domain).
const FROM = process.env.CONTACT_FROM_EMAIL ?? "MonteiroDev <contato@imgringo.dev>";

const SUBJECT_LABEL: Record<string, string> = {
  freelance: "Freelance",
  recruiting: "Recrutamento",
  network: "Network",
  question: "Dúvida",
  suggestion: "Sugestão",
};

// Best-effort throttle per server instance: one message per IP every 30 s.
const lastSent = new Map<string, number>();
const COOLDOWN_MS = 30_000;

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

function readValues(formData: FormData): ContactValues {
  const read = (key: string) => String(formData.get(key) ?? "").trim();
  return Object.fromEntries(FIELDS.map((f) => [f, read(f)])) as ContactValues;
}

function renderEmail(v: ContactValues) {
  const subject = SUBJECT_LABEL[v.subject];
  const name = `${v.firstName} ${v.lastName}`;
  const text = [`Nome: ${name}`, `E-mail: ${v.email}`, `Assunto: ${subject}`, "", v.message].join("\n");
  const html = `
    <div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#161616">
      <p style="margin:0 0 4px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#777">Contato pelo portfólio · ${escapeHtml(subject)}</p>
      <p style="margin:0 0 16px"><strong>${escapeHtml(name)}</strong> &lt;${escapeHtml(v.email)}&gt;</p>
      <p style="margin:0;white-space:pre-wrap">${escapeHtml(v.message)}</p>
    </div>`;
  return { subject: `[Portfólio · ${subject}] ${name}`, text, html };
}

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const values = readValues(formData);

  // Honeypot: real people never see or fill this field. Pretend it worked.
  if (String(formData.get("company") ?? "")) return { status: "success" };

  const errors = validateContact(values);
  if (Object.keys(errors).length) return { status: "invalid", errors, values };

  // CONTACT_RESEND_API_KEY: key of the imgringo.dev Resend account. RESEND_API_KEY is the
  // Vercel integration's key, whose domain is not verified yet.
  const apiKey = process.env.CONTACT_RESEND_API_KEY ?? process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[contact] CONTACT_RESEND_API_KEY is not set");
    return { status: "error", values };
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  if (now - (lastSent.get(ip) ?? 0) < COOLDOWN_MS) return { status: "success" };

  const email = renderEmail(values);
  try {
    const res = await fetch(RESEND_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [TO], reply_to: values.email, ...email }),
    });
    if (!res.ok) {
      console.error("[contact] Resend responded", res.status, await res.text());
      return { status: "error", values };
    }
  } catch (error) {
    console.error("[contact] Resend request failed", error);
    return { status: "error", values };
  }

  lastSent.set(ip, now);
  return { status: "success" };
}
