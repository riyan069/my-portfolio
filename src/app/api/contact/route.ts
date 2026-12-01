import { person } from "@/content/site";
import { validateContact, LIMITS, type ContactInput } from "@/lib/contact";

/**
 * POST /api/contact — sends the message through Resend's HTTP API.
 * Spam protection: honeypot field, minimum fill time, per-IP rate limit
 * (best-effort, per server instance), strict validation and size caps.
 *
 * Env: RESEND_API_KEY (required), CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL.
 */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string, now: number): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  const now = Date.now();
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  const raw = await req.text();
  if (raw.length > LIMITS.message * 2 + 2000) {
    return Response.json({ ok: false, error: "Message too large." }, { status: 413 });
  }

  let body: Partial<ContactInput>;
  try {
    body = JSON.parse(raw) as Partial<ContactInput>;
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const input = {
    name: String(body.name ?? ""),
    email: String(body.email ?? ""),
    message: String(body.message ?? ""),
  };

  // Bots: pretend success so they don't retry, but send nothing.
  const startedAt = Number(body.startedAt ?? 0);
  if (String(body.company ?? "") !== "" || !startedAt || now - startedAt < 3000) {
    return Response.json({ ok: true }, { status: 202 });
  }

  if (rateLimited(ip, now)) {
    return Response.json(
      { ok: false, error: "Too many messages — please try again later or email me directly." },
      { status: 429 },
    );
  }

  const errors = validateContact(input);
  if (Object.keys(errors).length > 0) {
    return Response.json({ ok: false, errors }, { status: 422 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return Response.json(
      { ok: false, error: "The contact form isn't configured yet — please email me directly." },
      { status: 503 },
    );
  }

  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO_EMAIL ?? person.email],
      reply_to: email,
      subject: `Portfolio message from ${name}`,
      text: `From: ${name} <${email}>\n\n${message}`,
      html: `<p><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
    }),
    signal: AbortSignal.timeout(10000),
  }).catch(() => null);

  if (!res || !res.ok) {
    return Response.json({ ok: false, error: "Couldn't send right now — please email me directly." }, { status: 502 });
  }
  return Response.json({ ok: true }, { status: 202 });
}
