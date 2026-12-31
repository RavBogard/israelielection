import "@/lib/i18n/ar/register";
import "@/lib/i18n/fa/register";
import "@/lib/i18n/de/register";
import "@/lib/i18n/fr/register";
import "@/lib/i18n/zh/register";
import { hallData } from "@/lib/hall/build";
import { hallLangs } from "@/lib/hall/langs";
import { israelDate } from "@/lib/home-since";
import type { Lang } from "@/lib/i18n";
import { resultsNow } from "@/lib/results-live";

/** What the hall on the home page can show, in one edition. Built ahead of time, and again each hour so that a date ahead leaves once it has passed. */
export const dynamic = "force-static";
export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => hallLangs.map((lang) => ({ lang }));

/** Open to any origin: WordPress shows a widget in a sandbox where this site is a stranger to itself. */
export async function GET(_: Request, { params }: { params: Promise<{ lang: string }> }) {
  return Response.json(hallData((await params).lang as Lang, israelDate(resultsNow())), { headers: { "Access-Control-Allow-Origin": "*" } });
}
