import "@/components/article/article.css";
import PageHead from "@/components/PageHead";
import Agreements from "@/components/government/Agreements";
import { agreements } from "@/lib/coalition-agreements";
import type { Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";

/** The body of /government/agreements in any edition. `now` decides which promises are past their date. */
export default function AgreementsPage({ lang, now }: { lang: Lang; now: number }) {
  const t = pageText(lang);
  return (
    <div className="wrap article-page">
      <PageHead title={t(agreements.title)} standfirst={t(agreements.standfirst)} />
      <Agreements now={now} lang={lang} />
    </div>
  );
}
