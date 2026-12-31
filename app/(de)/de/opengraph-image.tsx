import "@/lib/i18n/de/register";
import { homePicture } from "@/lib/hall/picture";
import { israelDate } from "@/lib/home-since";
import { resultsNow } from "@/lib/results-live";

/** The picture chat apps show for this edition's home page, and for its pages without one of their own. */
export const revalidate = 3600;
export const alt = "Hält Israels Regierung? Die 120 Sitze der Knesset nach Parteien.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return homePicture("de", israelDate(resultsNow()));
}
