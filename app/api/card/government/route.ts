import type { NextRequest } from "next/server";
import { israelDate } from "@/lib/home-since";
import { resultsNow } from "@/lib/results-live";
import { homePicture } from "@/lib/hall/picture";

/** The 120 seats as a picture, for email newsletters (/widgets). It prints the day the seats were checked. */
export const GET = (req: NextRequest) => homePicture(req.nextUrl.searchParams.get("lang") === "he" ? "he" : "en", israelDate(resultsNow()));
