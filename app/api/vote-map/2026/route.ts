import { readCertifiedLocalities } from "@/lib/certified-localities";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
/** GET /api/vote-map/2026: the certified 2026 vote by locality, in the shape of public/vote-map/<year>.json. */
export async function GET() {
  let election = null;
  try {
    election = await readCertifiedLocalities();
  } catch {
    // An unreachable store is the same to a reader as no file.
  }
  return election
    ? Response.json(election, { headers: { "Cache-Control": "public, max-age=0, s-maxage=3600" } })
    : Response.json({ state: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
}
