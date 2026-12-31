import "@/lib/i18n/zh/register";
import { homePicture } from "@/lib/hall/picture";
import { israelDate } from "@/lib/home-since";
import { resultsNow } from "@/lib/results-live";

/** The picture chat apps show for this edition's home page, and for its pages without one of their own. */
export const revalidate = 3600;
export const alt = "以色列政府能撑下去吗？以色列议会的 120 个席位，按政党排列。";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return homePicture("zh", israelDate(resultsNow()));
}
