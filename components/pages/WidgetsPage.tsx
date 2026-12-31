import "@/lib/i18n/overlays";
import WidgetGallery, { type Choice } from "@/components/embeds/WidgetGallery";
import { PICKER_WORDS } from "@/components/embeds/picker-words";
import Corrections from "@/components/Corrections";
import PageHead from "@/components/PageHead";
import { editionPath, type Lang } from "@/lib/i18n";
import { correctionText } from "@/lib/i18n/corrections";
import { pageDict, pageText } from "@/lib/i18n/page-text";
import { widgetItems } from "@/lib/widget-items";
import { FULL, WIDGETS } from "@/lib/widgets";
import "./widgets.css";

/** The widgets that also come as a picture for email, and the page each picture opens. The pictures are drawn in English and Hebrew. */
const PICTURES: Record<string, [card: string, page: string]> = { grid: ["government", "/government"], countdown: ["deadlines", "/government/how-it-could-end"], deadlines: ["deadlines", "/government/how-it-could-end"] };

/** The order an editor meets them in: the widest first, one party and one date last. */
const ORDER = ["moment", "vote", "deadlines", "count", "grid", "party", "countdown"];

/** /widgets: every embed, live, with its code beside it. */
export default function WidgetsPage({ lang = "en" }: { lang?: Lang }) {
  const t = pageText(lang);
  const picture = (id: string): Choice["picture"] => (PICTURES[id] && (lang === "en" || lang === "he") ? { src: `/api/card/${PICTURES[id][0]}?lang=${lang}`, page: editionPath(PICTURES[id][1], lang)! } : null);
  // A widget with nothing to show in this language yet is left out.
  const choices: Choice[] = [...WIDGETS.map((w) => ({ ...w, items: widgetItems(w.id, lang) })).filter((w) => w.items.length), ...FULL.map((w) => ({ ...w, items: [] }))]
    .filter((w) => ORDER.includes(w.id)).sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)).map((w) => ({ id: w.id, height: w.height, title: t(w.title), text: t(w.text), items: w.items, picture: picture(w.id) }));
  return (
    <div className="wrap article-page widgets" data-testid="widgets">
      <PageHead title={t("For reporters")} standfirst={<>{t("Live pictures of Israeli politics to put in your stories, a contact for interviews, and a way to report a mistake.")} <a href="#corrections">{correctionText(lang).title}</a></>} />
      <h2 className="sec-h">{t("Put these on your site")}</h2>
      <p className="wg-lead">{t("For news sites, congregations, schools and blogs. Each widget updates itself when the facts change.")}</p>
      <WidgetGallery choices={choices} dict={pageDict(lang, Object.values(PICKER_WORDS))} lang={lang} />
      <section aria-labelledby="w-terms">
        <h2 id="w-terms">{t("Using them")}</h2>
        <p>{t("Anyone may embed these for noncommercial use (CC BY-NC 4.0), and news organizations may embed them too, commercial ones included. Keep the credit line under each one.")}</p>
        <p>{t("The widgets set no cookies, show no ads and do not track your readers. When a reader taps through to this site, we can see which site sent them.")}</p>
        <p>{t("In your editor, look for a block called “Embed”, “Custom HTML” or “iframe”. If your system removes scripts, the widget still works, at the height in the code.")}</p>
      </section>
      <Corrections lang={lang} />
    </div>
  );
}
