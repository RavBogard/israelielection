import Link from "next/link";
import SourceList from "@/components/SourceList";
import { answersFor, type AnswerPage } from "@/lib/answers";
import { unfold } from "@/lib/folds";
import type { Lang } from "@/lib/i18n";
import "./answers.css";

/** Short answers to what people ask a search engine, on the page that holds the full answer. English only (lib/answers.ts). */
export default function Answers({ page, today, lang = "en" }: { page: AnswerPage; today: string; lang?: Lang }) {
  const items = lang === "en" ? answersFor(page, today) : [];
  if (!items.length) return null;
  return (
    <section className="qa" aria-labelledby="qa-h" data-testid="answers">
      <h2 id="qa-h">Quick answers</h2>
      <div className="qa-list">
        {items.map((x) => (
          <div key={x.q}>
            <h3>{x.q}</h3>
            <p>{x.a}{x.more && <> <Link href={unfold(x.more.href)}>{x.more.label}</Link></>}</p>
            <SourceList list={x.sources} lang="en" />
          </div>
        ))}
      </div>
    </section>
  );
}
