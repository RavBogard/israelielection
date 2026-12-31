import RelatedLinks from "../reference/RelatedLinks";
import Link from "next/link";
import type { ComponentType, ReactNode } from "react";
import "./article.css";
import type { ArticleMeta } from "@/lib/articles";
import { articleData } from "@/lib/article-search";
import CorrectionLink from "../CorrectionLink";
import { Chart } from "./Article";
import { LEAD_CHARTS, LEAD_FIGURES } from "./leads";
import { beforeVoteNote } from "@/lib/i18n/reference";
import { ELECTION_DAY } from "@/lib/election-date";

const DATE = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export type Sibling = { href: string; title: string };

/**
 * The frame of every reference page: the section it belongs to, title, dek, check date and
 * body in a reading column, with the rest of the section in a rail beside it on wide screens.
 */
export default function ArticleShell({
  meta,
  Body,
  section,
  siblings = [],
  current,
  foreword,
  lead,
  after,
  wide,
}: {
  meta: ArticleMeta;
  Body: ComponentType<{ components?: Record<string, ComponentType<{ id: string }>> }>;
  section: Sibling;
  siblings?: Sibling[];
  current?: string;
  /** A block set before the body: the author's signed note on About, the coalition agreements on issue pages. */
  foreword?: ReactNode;
  /** The page's lead figure, set right under the title so the graphic comes before the prose. */
  lead?: ReactNode;
  /** A block set after the body, before the page's links (the communities' 2026 count). */
  after?: ReactNode;
  /** A part of the page below the article, at the page's full width. */
  wide?: ReactNode;
}) {
  const leadFigure = !lead && current ? LEAD_FIGURES[current] : undefined;
  const leadChart = !lead && !leadFigure && current ? LEAD_CHARTS[current] : undefined;
  const LeadFigure = leadFigure?.Figure;
  // The lead moves to the top, so the body leaves it out where the copy places it.
  const hidden = Object.fromEntries((leadFigure?.hides ?? []).map((name) => [name, () => null]));
  const components = leadChart ? { Chart: ({ id }: { id: string }) => (id === leadChart ? null : <Chart id={id} />) } : leadFigure?.hides ? hidden : undefined;
  const data = current ? articleData(current, meta, section) : null;
  return (
    <div className="wrap article-page">
      {data && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: data }} />}
      <div className={`article-grid${siblings.length ? "" : " solo"}`}>
        <article className="article">
          <h1>{meta.title}</h1>
          <p className="dek">{meta.dek}</p>
          {lead ?? (LeadFigure ? <div className="lead-fig"><LeadFigure /></div> : leadChart && <div className="lead-fig"><Chart id={leadChart} /></div>)}
          <p className="checked">Facts checked {DATE.format(new Date(meta.checked))}. Every number shows its source and date.{meta.checked < ELECTION_DAY && <>{" "}<span className="checked-note">{beforeVoteNote("en").lead}<Link href="/results">{beforeVoteNote("en").link}</Link>.</span></>}</p>
          {foreword}
          <div className="body">
            <Body components={components} />
          </div>
          {after}
          {current && current.startsWith("/issues/") && <p className="article-export"><Link href={`/export/issue?issue=${({"haredi-draft":"draft",courts:"courts","war-hostages":"war","west-bank":"wb","religion-state":"relig",economy:"econ","palestinian-state":"pstate"} as Record<string,string>)[current.split("/").at(-1)!] ?? ""}`}>Print or export recorded party positions on this issue</Link></p>}
          <p className="article-correction"><CorrectionLink page={current} />. <Link href="/widgets#corrections">Correction history and verification</Link></p>
          {current && <RelatedLinks path={current} lang="en" />}
        </article>
        {siblings.length > 0 && (
          <nav className="rail" aria-label={`More in ${section.title}`}>
            <p className="lbl">
              <Link href={section.href}>{section.title}</Link>
            </p>
            <ol>
              {siblings.map((s) => (
                <li key={s.href}>{s.href === current ? <span aria-current="page">{s.title}</span> : <Link href={s.href}>{s.title}</Link>}</li>
              ))}
            </ol>
          </nav>
        )}
      </div>
      {wide}
    </div>
  );
}
