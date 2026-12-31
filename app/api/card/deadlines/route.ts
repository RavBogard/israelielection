import type { NextRequest } from "next/server";
import { SIZE } from "@/lib/og";
import { deadlineCard } from "@/lib/og-deadlines";

/** The dates that could end the government as a picture, for email newsletters (/widgets). Dates, never days left: an email is read late. */
export const GET = (req: NextRequest) => deadlineCard(req.nextUrl.searchParams.get("lang") === "he" ? "he" : "en", SIZE, { "Cache-Control": "public, max-age=3600, s-maxage=3600" });
