/**
 * Email signup and sending for the weekly summary, through Resend. There is no database here: a signed link carries the
 * address until the reader confirms it, and Resend keeps the list. Server only. Off until
 * lib/weekly-switch.ts turns it on and RESEND_API_KEY is set.
 */
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { sharedLimit } from "./political-record/rate-limit";
import { SITE, weeklyHtml, weeklyText, type Weekly } from "./weekly";
import { EMAIL_ON } from "./weekly-switch";

const FROM = "Israel Votes <updates@israelvotes.org>", SEGMENT = "Weekly summary", API = "https://api.resend.com";
export const emailOpen = () => EMAIL_ON && !!process.env.RESEND_API_KEY;
/** One purpose, one derived secret, so a signature here is never valid anywhere else. */
export const derived = (purpose: string) => createHash("sha256").update(`israel-votes:${purpose}:${process.env.RESEND_API_KEY ?? ""}`).digest("hex");

export const CONFIRM_HOURS = 48;
export const validEmail = (v: unknown): v is string => typeof v === "string" && v.length <= 254 && /^[^\s@<>",;:\\()[\]]+@[^\s@<>",;:\\()[\]]+\.[a-z0-9-]{2,}$/i.test(v);
const sign = (body: string) => createHmac("sha256", derived("confirm")).update(body).digest("base64url");
export function confirmToken(email: string, now = Date.now()): string {
  const body = Buffer.from(JSON.stringify({ e: email, x: now + CONFIRM_HOURS * 3_600_000 })).toString("base64url");
  return `${body}.${sign(body)}`;
}
export function readToken(token: unknown, now = Date.now()): string | null {
  if (typeof token !== "string" || token.length > 1200) return null;
  const [body, mac, extra] = token.split(".");
  if (!body || !mac || extra !== undefined) return null;
  const a = Buffer.from(mac), b = Buffer.from(sign(body));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const { e, x } = JSON.parse(Buffer.from(body, "base64url").toString()) as { e: string; x: number };
  return x > now && validEmail(e) ? e : null;
}

type Answer = { status: number; body: Record<string, unknown> };
async function resend(method: string, path: string, body?: unknown, key?: string): Promise<Answer> {
  const res = await fetch(API + path, {
    method, cache: "no-store", signal: AbortSignal.timeout(15_000),
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", ...(key && { "Idempotency-Key": key }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: (await res.json().catch(() => ({}))) as Record<string, unknown> };
}
/** The status alone: Resend's own message can repeat the address, which must not reach the logs. */
function need(a: Answer, step: string): Record<string, unknown> {
  if (a.status < 200 || a.status > 299) throw new Error(`resend_${step}_${a.status}`);
  return a.body;
}

export async function sendConfirmation(email: string, words: { subject: string; body: string; button: string; dir: "ltr" | "rtl" }, path: string) {
  const url = `${SITE}${path}#${confirmToken(email)}`;
  const html = `<!doctype html><html dir="${words.dir}"><body style="font:16px/1.55 -apple-system,'Segoe UI',Arial,sans-serif;color:#2a2925;padding:20px"><p style="font:bold 20px Georgia,serif;color:#000">Israel Votes</p><p>${words.body}</p><p style="margin:22px 0"><a href="${url}" style="background:#000;color:#fff;padding:11px 18px;text-decoration:none;display:inline-block">${words.button}</a></p></body></html>`;
  need(await resend("POST", "/emails", { from: FROM, to: [email], subject: words.subject, html, text: `${words.body}\n\n${url}` }), "confirm");
}

async function segment(): Promise<string> {
  const list = need(await resend("GET", "/segments?limit=100"), "segments").data as { id: string; name: string }[] | undefined;
  return list?.find((s) => s.name === SEGMENT)?.id ?? (need(await resend("POST", "/segments", { name: SEGMENT }), "segment").id as string);
}
/** Adds a confirmed address. Someone who left and signs up again is let back in, which only their own confirmation can do. */
export async function subscribe(email: string) {
  const id = await segment(), path = `/contacts/${encodeURIComponent(email)}`;
  const made = await resend("POST", "/contacts", { email, unsubscribed: false, segments: [{ id }] });
  if (made.status >= 200 && made.status < 300) return;
  need(await resend("PATCH", path, { unsubscribed: false }), "contact");
  need(await resend("POST", `${path}/segments/${id}`), "join");
}

export const issueName = (w: Weekly) => `Weekly summary ${w.date}`;
const DAY = 86_400_000, FRESH = 4;
/** Whether an issue may go out: approved, dated today or up to four days ago, so an old file never sends itself. */
export const sendable = (w: Weekly | undefined, now = Date.now()): w is Weekly => {
  if (!w?.approved) return false;
  const age = now - Date.parse(`${w.date}T00:00:00+02:00`);
  return age >= 0 && age < FRESH * DAY;
};
/**
 * Sends the newest approved issue to the list, once. Resend's own record of the broadcast, by name, is what says it has
 * gone; the lock stops two calls at the same moment. Anyone may call this: it can only do what the approval already allowed.
 */
export async function sendIssue(w: Weekly): Promise<"sent" | "already" | "busy"> {
  if (!(await sharedLimit(`weekly-send:${w.date}`, 1, 600)).allowed) return "busy";
  const name = issueName(w), list = need(await resend("GET", "/broadcasts?limit=100"), "broadcasts").data as { name?: string }[] | undefined;
  if (list?.some((b) => b.name === name)) return "already";
  need(await resend("POST", "/broadcasts", { segment_id: await segment(), from: FROM, subject: w.title, name, html: weeklyHtml(w), text: weeklyText(w), send: true }), "broadcast");
  return "sent";
}
