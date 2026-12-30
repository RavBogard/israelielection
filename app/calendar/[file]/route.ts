import { deadlineCalendar } from "@/lib/deadline-calendar";
import { LANGS } from "@/lib/i18n";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ file: `${lang}.ics` }));

/** /calendar/<lang>.ics: the government's deadlines, for a calendar app to follow. */
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params, lang = LANGS.find((l) => file === `${l}.ics`);
  if (!lang) return new Response("Not found", { status: 404 });
  return new Response(deadlineCalendar(lang), { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `inline; filename="israel-votes-${file}"` } });
}
