import type { NextRequest } from "next/server";
import { SIZE } from "@/lib/og";
import { governmentCard } from "@/lib/og-government";

/** The 120 seats as a picture, for email newsletters (/widgets). It prints the day the seats were checked. */
export const GET = (req: NextRequest) => governmentCard(req.nextUrl.searchParams.get("lang") === "he" ? "he" : "en", SIZE, { "Cache-Control": "public, max-age=3600, s-maxage=3600" });
