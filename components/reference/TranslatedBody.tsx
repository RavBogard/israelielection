import { chartLabelEdition } from "@/lib/reference/catalog";
import type { ReactNode } from "react";
import type {
  SourceDocument,
  TranslationDocument,
} from "@/lib/reference/translations";
import { isRtl, type Lang } from "@/lib/i18n";
import { longDate } from "@/lib/format";
import { sourceCheckedText, beforeVoteNote } from "@/lib/i18n/reference";
import { editionPath } from "@/lib/i18n";
import { ELECTION_DAY } from "@/lib/election-date";
import Link from "next/link";
import {
  referenceText,
  widgetNotice,
  quotationNotice,
} from "@/lib/i18n/reference";
import { Chart, Positions, positionsTranslated } from "../article/Article";
import WhatIf from "../article/WhatIf";
import BallotLead from "../article/BallotLead";
/** A small text renderer, never MDX/eval. Links must already match the source invariants. */
function inline(text: string, lang: Lang): ReactNode[] {
  const result: ReactNode[] = [];
  const re =
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)|\*\*((?:[^*]|\*(?!\*))+)\*\*|(?<![\w*])\*([^*\s](?:[^*\n]*[^*\s])?)\*(?![\w*])/g;
  let cursor = 0;
  for (const m of text.matchAll(re)) {
    result.push(text.slice(cursor, m.index));
    result.push(
      m[1] ? (
        <a key={m.index} href={editionPath(m[2], lang) ?? m[2]}>
          {inline(m[1], lang)}
        </a>
      ) : m[3] ? (
        <strong key={m.index}>{inline(m[3], lang)}</strong>
      ) : (
        <em key={m.index}>{m[4]}</em>
      ),
    );
    cursor = m.index! + m[0].length;
  }
  result.push(text.slice(cursor));
  return result;
}
/** A paragraph, or a list when every line of the block is a list item, as in the English source. */
function Prose({ text, lang }: { text: string; lang: Lang }) {
  const lines = text.split("\n").filter((l) => l.trim());
  for (const [Tag, mark] of [
    ["ul", /^- /],
    ["ol", /^\d+\. /],
  ] as const)
    if (lines.length > 1 && lines.every((l) => mark.test(l)))
      return (
        <Tag>
          {lines.map((l) => (
            <li key={l}>{inline(l.replace(mark, ""), lang)}</li>
          ))}
        </Tag>
      );
  return <p style={{ whiteSpace: "pre-line" }}>{inline(text, lang)}</p>;
}
/** "Name. Role. Outlet. https://… . Date", as the source blocks join a quotation's credit, with the outlet as the link. */
function Credit({ text, lang }: { text: string; lang: Lang }) {
  const m = /^(.+)\. (https?:\/\/\S+)\. (.+)$/.exec(text);
  if (!m) return <>{inline(text, lang)}</>;
  const cut = m[1].lastIndexOf(". ") + 2;
  const iso = /^\d{4}-\d\d-\d\d$/.test(m[3]);
  return (
    <>
      {cut > 1 && m[1].slice(0, cut)}
      <a href={m[2]}>
        <bdi>{m[1].slice(cut > 1 ? cut : 0)}</bdi>
      </a>
      {lang === "zh" ? "，" : lang === "ar" || lang === "fa" ? "، " : ", "}
      {iso ? longDate(m[3], lang) : m[3]}.{" "}
    </>
  );
}
export default function TranslatedBody({
  source,
  translation,
  lang,
  title,
  foreword,
}: {
  source: SourceDocument;
  translation: TranslationDocument;
  lang: Lang;
  title?: string;
  /** A block set before the body, as on the English page. */
  foreword?: ReactNode;
}) {
  const t = referenceText(lang);
  const heading = source.blocks.findIndex((b) => b.kind === "title"),
    summary = source.blocks.findIndex((b) => b.kind === "summary");
  return (
    <div className="article-grid solo">
      <article className="article">
        {(title || heading >= 0) && (
          <h1>{title ?? translation.blocks[heading].text}</h1>
        )}
        {summary >= 0 && (
          <p className="dek">{inline(translation.blocks[summary].text, lang)}</p>
        )}
        <p className="checked">
          {sourceCheckedText(lang)}{" "}
          <time dateTime={source.checked}>
            {/^\d{4}-\d\d-\d\d$/.test(source.checked)
              ? longDate(source.checked, lang)
              : source.checked}
          </time>
          .
          {source.checked < ELECTION_DAY && (
            <>
              {" "}
              <span className="checked-note">
                {beforeVoteNote(lang).lead}
                <Link href={editionPath("/results", lang) ?? "/results"}>{beforeVoteNote(lang).link}</Link>.
              </span>
            </>
          )}
        </p>
        {foreword}
        <div className="body">
          {source.blocks.map((block, i) => {
            const text = translation.blocks[i].text;
            if (block.kind === "title" || block.kind === "summary") return null;
            if (block.kind === "heading")
              return (
                <h2 key={block.id} id={block.anchor}>
                  {inline(text, lang)}
                </h2>
              );
            if (block.kind === "quote")
              return (
                <figure className="quote" key={block.id}>
                  <blockquote>{inline(text, lang)}</blockquote>
                  <figcaption>
                    {source.blocks[i - 1]?.kind === "attribution" && (
                      <Credit text={translation.blocks[i - 1].text} lang={lang} />
                    )}
                    {quotationNotice(lang)}
                  </figcaption>
                </figure>
              );
            // Set under its quotation, which always follows it.
            if (block.kind === "attribution") return null;
            if (block.kind === "widget") {
              const w = block.widget!;
              const chart =
                w.name === "Chart" ? chartLabelEdition(w.attrs.id, lang) : null;
              const localized =
                w.name === "WhatIf" ||
                w.name === "BallotLead" ||
                chart?.state === "ready" ||
                (w.name === "Positions" &&
                  positionsTranslated(w.attrs.issue, lang));
              return (
                <section className="reference-widget" key={block.id}>
                  {!localized && (
                    <p className="fig-src">
                      <a href={source.path + "?original=en"} hrefLang="en">
                        {t.original}
                      </a>
                      . {widgetNotice(lang)}
                    </p>
                  )}
                  <div
                    lang={localized || w.name === "Positions" ? lang : "en"}
                    dir={(w.name === "Positions" || w.name === "WhatIf" || w.name === "BallotLead") && isRtl(lang) ? "rtl" : "ltr"}
                  >
                    {w.name === "Chart" ? (
                      <Chart
                        id={w.attrs.id}
                        labels={
                          chart?.state === "ready" ? chart.labels : undefined
                        }
                        lang={chart?.state === "ready" ? lang : "en"}
                      />
                    ) : w.name === "Positions" ? (
                      <Positions issue={w.attrs.issue} lang={lang} />
                    ) : w.name === "WhatIf" ? (
                      <WhatIf lang={lang} />
                    ) : w.name === "BallotLead" ? (
                      <BallotLead lang={lang} />
                    ) : null}
                  </div>
                </section>
              );
            }
            return (
              <Prose key={block.id} text={text} lang={lang} />
            );
          })}
        </div>
      </article>
    </div>
  );
}
