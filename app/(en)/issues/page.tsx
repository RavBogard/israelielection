import type { Metadata } from "next";
import Link from "next/link";
import { alternates } from "@/lib/canonical";
import PolicyRecords from "@/components/reference/PolicyRecords";
import CompareSection from "@/components/compare/CompareSection";
import SectionIndex from "@/components/article/SectionIndex";
import { seatContextForRender } from "@/lib/seat-context-server";
import { seatBasisPhrase } from "@/lib/i18n/post-count";
import { SplitMini } from "@/components/article/Article";
import compareText from "@/lib/i18n/compare";
import { issueIndex } from "@/lib/content";
import type { IssueSlug } from "@/lib/articles";
import { clausesFor } from "@/lib/coalition-agreements";
import { meta as lens } from "@/content/american-lens.mdx";

export const metadata: Metadata = { title: "The issues", description: "Seven questions that divide Israel: where the lists in the Knesset stand on each, and what the governing parties agreed about it.", alternates: alternates("/issues") };

/** The page head says one thing; the rest of the intro is the American lens card below. */
const lead = (basis: string) => `Seven questions that divide Israel. Under each: how the Knesset splits, by the lists' campaign answers and ${basis}, and what the governing parties agreed in December.`;

/** The question's campaign split, then the coalition agreements' clauses on it. */
const Figure = ({ issue }: { issue: IssueSlug }) => {
  const clauses = clausesFor(issue);
  return (
    <>
      <SplitMini issue={issue} />
      {clauses.length > 0 && (
        <div className="ix-agreed">
          <h3>What the government agreed</h3>
          <ul>{clauses.map((c) => <li key={c.id}><Link href={`/issues/${issue}`}>{c.title}</Link></li>)}</ul>
        </div>
      )}
    </>
  );
};

export default async function Page() {
  const context = await seatContextForRender();
  const items = (await issueIndex()).map((s) => ({ href: s.href, title: s.meta.title, dek: s.meta.dek, figure: <Figure issue={s.href.split("/").at(-1) as IssueSlug} /> }));
  return (
    <SectionIndex
      title="The issues"
      intro={lead(seatBasisPhrase(context, "en"))}
      items={items}
      jump={{ href: "#compare", label: compareText.en.title }}
      after={<CompareSection lang="en" />}
      records={<PolicyRecords lang="en" />}
      extra={{ href: "/american-lens", title: lens.title, dek: lens.dek, label: "Also" }}
    />
  );
}
