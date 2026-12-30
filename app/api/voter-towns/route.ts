import { readCountRecord } from "@/lib/election-lifecycle/count-store";
import { parseGeography } from "@/lib/election-lifecycle/geography";
import { townGroups, type VoterTownsResponse } from "@/lib/voters";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
/** GET /api/voter-towns: the community town groups, 2022 against 2026. Reads the saved committee file only. */
export async function GET() {
  let body: VoterTownsResponse = { state: "unavailable" };
  try {
    const record = await readCountRecord();
    if (record?.raw && record.current)
      body = townGroups(parseGeography(record.raw, record.current.sourceUpdatedAt ?? record.current.capturedAt, null));
  } catch {
    // An unreadable or malformed file is the same to a reader as no file.
  }
  return Response.json(body, body.state === "ready"
    ? { headers: { "Cache-Control": "public, max-age=0, s-maxage=3600" } }
    : { status: 503, headers: { "Cache-Control": "no-store" } });
}
