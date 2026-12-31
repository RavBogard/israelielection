import "@/lib/i18n/ar/register";
import "@/lib/i18n/fa/register";
import "@/lib/i18n/de/register";
import "@/lib/i18n/fr/register";
import "@/lib/i18n/zh/register";
import { hallData } from "@/lib/hall/build";
import { findMoment } from "@/lib/hall/moments";
import { momentPicture } from "@/lib/hall/picture";
import { israelDate } from "@/lib/home-since";
import { isLang } from "@/lib/i18n";
import { resultsNow } from "@/lib/results-live";

/** The preview picture of one moment of the 120 seats: /api/card/seats/en/2021-06-13. */
export async function GET(_: Request, { params }: { params: Promise<{ lang: string; moment: string }> }) {
  const { lang, moment } = await params;
  if (!isLang(lang)) return new Response(null, { status: 404 });
  const data = hallData(lang, israelDate(resultsNow())), found = findMoment(data, moment);
  return found ? momentPicture(data, found, lang) : new Response(null, { status: 404 });
}
