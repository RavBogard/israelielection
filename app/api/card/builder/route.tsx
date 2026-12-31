import type { NextRequest } from "next/server";
import { restoreRoles } from "@/lib/coalition-arrangement";
import { hallData } from "@/lib/hall/build";
import { builderPicture } from "@/lib/hall/picture";
import { israelDate } from "@/lib/home-since";
import { LANGS, type Lang } from "@/lib/i18n";
import { resultsNow } from "@/lib/results-live";

/** The Coalition Builder's preview picture, or with ?with= the line-up of today's parties that someone sent. */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams, lang = LANGS.find((l) => l === q.get("lang")) ?? ("en" as Lang), today = israelDate(resultsNow());
  const ids = Object.keys(hallData(lang, today).party), cabinet = (q.get("with") ?? "").split(",").filter((id) => ids.includes(id));
  const { overrides } = restoreRoles(q, ids);
  return builderPicture(lang, today, cabinet.length ? { cabinet, support: ids.filter((id) => !cabinet.includes(id) && overrides[id] === "support") } : undefined);
}
