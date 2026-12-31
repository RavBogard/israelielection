import saved from "@/data/vote-map-2026.json";
import { readCertifiedLocalities } from "@/lib/certified-localities";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
/**
 * GET /api/vote-map/2026: the certified 2026 vote by locality, in the shape of public/vote-map/<year>.json. The certified
 * result does not change, so when the count store is empty or cannot be reached readers get the copy saved from it.
 */
export async function GET() {
  let election = null;
  try {
    election = await readCertifiedLocalities();
  } catch {
    // The saved copy answers.
  }
  return Response.json(election ?? saved, { headers: { "Cache-Control": "public, max-age=0, s-maxage=3600" } });
}
