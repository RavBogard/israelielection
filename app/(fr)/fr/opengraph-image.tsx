import "@/lib/i18n/fr/register";
import { homePicture } from "@/lib/hall/picture";
import { israelDate } from "@/lib/home-since";
import { resultsNow } from "@/lib/results-live";

/** The picture chat apps show for this edition's home page, and for its pages without one of their own. */
export const revalidate = 3600;
export const alt = "Le gouvernement israélien va-t-il durer ? Les 120 sièges de la Knesset, parti par parti.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return homePicture("fr", israelDate(resultsNow()));
}
