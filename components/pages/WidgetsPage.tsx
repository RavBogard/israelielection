import "@/components/embed.css";
import EmbedCode from "@/components/EmbedCode";
import PageHead from "@/components/PageHead";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import "./widgets.css";

/** `height` fits the widget at 360 pixels, where it is tallest; widgets.css shows the previews at the width of an article column. The Coalition Builder is left out: it is a page, 5,000 pixels tall. */
export const WIDGETS = [
  { path: "deadlines", height: 980, title: "Will Israel's government last?", text: "The dates that could end the government, with the days left and what follows if each is missed. The count changes by itself every day." },
  { path: "grid", height: 1020, title: "Who sits where in the Knesset", text: "All 120 seats: the coalition, its outside support and the opposition. It follows any party that changes sides." },
] as const;

/** /widgets: the embeds other sites can use, each shown live above its code. */
export default function WidgetsPage({ lang = "en" }: { lang?: Lang }) {
  const t = pageText(lang);
  return (
    <div className="wrap article-page widgets" data-testid="widgets">
      <PageHead title={t("Put these on your site")} standfirst={t("Free for papers, congregations, schools and blogs. Each widget updates itself when the facts change. Copy the code and paste it where you want the widget to appear.")} />
      {WIDGETS.map((w) => (
        <section key={w.path} aria-labelledby={`w-${w.path}`}>
          <h2 id={`w-${w.path}`}>{t(w.title)}</h2>
          <p>{t(w.text)}</p>
          <iframe src={editionPath(`/embed/${w.path}`, lang)!} title={t(w.title)} height={w.height} loading="lazy" />
          <EmbedCode path={w.path} height={w.height} label={t(w.title)} lang={lang} />
        </section>
      ))}
      <section aria-labelledby="w-terms">
        <h2 id="w-terms">{t("Using them")}</h2>
        <p>{t("Anyone may embed these for noncommercial use (CC BY-NC 4.0), and newspapers may embed them too, commercial ones included. Keep the credit line under each one. The height in the code fits a phone. In a column wider than 750 pixels, 520 is enough for the countdown.")}</p>
      </section>
    </div>
  );
}
