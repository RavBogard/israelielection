import { CALL_LANGS, callView, calls } from "@/lib/calls";
import { hallData } from "@/lib/hall/build";
import { momentPicture } from "@/lib/hall/picture";
import { israelDate } from "@/lib/home-since";
import { pageText } from "@/lib/i18n/page-text";
import { resultsNow } from "@/lib/results-live";

/** The preview picture of a vote to call: all 120 in their places and the question, with no sides taken and no count. */
export async function GET(req: Request, { params }: { params: Promise<{ vote: string }> }) {
  const { vote } = await params;
  if (!calls.some((c) => c.id === vote)) return new Response(null, { status: 404 });
  const asked = new URL(req.url).searchParams.get("lang"), lang = CALL_LANGS.find((l) => l === asked) ?? "en";
  const today = israelDate(resultsNow()), c = callView(vote, today, lang)!, D = hallData(lang, today), now = D.stops.find((s) => s.kind === "now")!;
  const parts = Object.entries(D.party).map(([id, p]) => [id, p.n, p.k, "o"] as [string, string, number, "o"]);
  return momentPicture(D, { stop: { ...now, kind: "gov", co: null, parts }, issue: null, signed: false, branch: 0 }, lang, { when: pageText(lang)("Call the vote"), title: c.title, under: [], unmarked: true });
}
