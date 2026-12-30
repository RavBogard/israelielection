import { NextResponse } from "next/server";
import { editionPath, isLang, isRtl } from "@/lib/i18n";
import { subscriptionText } from "@/lib/i18n/subscriptions";
import { requestLimit } from "@/lib/political-record/rate-limit";
import { weeklies } from "@/lib/weekly";
import { derived, emailOpen, readToken, sendable, sendConfirmation, sendIssue, subscribe, validEmail } from "@/lib/weekly-email";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const reply = (state: string, status = 200) => NextResponse.json({ state }, { status, headers: { "Cache-Control": "no-store" } });
const HOUR = 3600, DAILY = 90; // Resend's free plan sends 100 single emails a day.

export async function POST(request: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  if (!["subscribe", "confirm", "send"].includes(action)) return reply("not_found", 404);
  if (!emailOpen()) return reply("closed", 503);
  try {
    if (action === "send") {
      const issue = weeklies[0];
      if (!sendable(issue)) return reply("nothing_to_send");
      return reply(await sendIssue(issue));
    }
    const raw = await request.text();
    if (raw.length > 2000) return reply("invalid", 400);
    const body = JSON.parse(raw) as Record<string, unknown>;
    if (action === "confirm") {
      if (!(await requestLimit(request, "weekly-confirm", 2000, 20, HOUR, derived("rate"))).allowed) return reply("limited", 429);
      const email = readToken(body.token);
      if (!email) return reply("invalid", 400);
      await subscribe(email);
      return reply("confirmed");
    }
    const email = typeof body.email === "string" ? body.email.trim() : body.email, lang = typeof body.lang === "string" && isLang(body.lang) ? body.lang : "en";
    if (!validEmail(email)) return reply("invalid", 400);
    if (body.website) return reply("sent"); // a field no person sees, filled in only by bots
    if (!(await requestLimit(request, "weekly-signup", DAILY, 5, 24 * HOUR, derived("rate"))).allowed) return reply("limited", 429);
    const t = subscriptionText(lang);
    await sendConfirmation(email, { subject: t.mailSubject, body: t.mailBody, button: t.confirm, dir: isRtl(lang) ? "rtl" : "ltr" }, editionPath("/subscriptions/confirm", lang)!);
    return reply("sent");
  } catch (e) {
    if (e instanceof SyntaxError) return reply("invalid", 400);
    console.error(`weekly ${action}: ${e instanceof Error ? e.message : "failed"}`);
    return reply("failed", 502);
  }
}
