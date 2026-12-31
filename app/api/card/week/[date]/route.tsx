import { shortDate } from "@/lib/format";
import { hallData } from "@/lib/hall/build";
import { momentPicture } from "@/lib/hall/picture";
import { israelDate } from "@/lib/home-since";
import { resultsNow } from "@/lib/results-live";
import { weeklyOn } from "@/lib/weekly";
import { weekStop } from "@/lib/weekly-seats";

/** The preview picture of a weekly edition: its title over the last of its votes. */
export async function GET(_: Request, { params }: { params: Promise<{ date: string }> }) {
  const w = weeklyOn((await params).date), stop = w && weekStop(w, (w.seats?.length ?? 1) - 1);
  if (!w || !stop) return new Response(null, { status: 404 });
  return momentPicture(hallData("en", israelDate(resultsNow())), { stop, issue: null, signed: false, branch: 0 }, "en", { when: `The week of ${shortDate(w.from)} to ${shortDate(w.to)}`, title: w.title, under: [] });
}
