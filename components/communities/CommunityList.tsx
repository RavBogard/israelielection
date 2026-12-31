import Link from "next/link";
import { editionPath, type Lang } from "@/lib/i18n";
import { COMMUNITIES } from "@/lib/articles";
import { sourceForPath, translatedReference } from "@/lib/reference/catalog";
import { referenceTitle } from "@/lib/reference/title";
import { sectionTitle } from "@/components/reference/ReferenceList";
import "./community-list.css";

/** The nine groups of voters, each linked to its own page, under the vote map. */
export default function CommunityList({ lang }: { lang: Lang }) {
  const rows = COMMUNITIES.map((slug) => {
    const href = `/communities/${slug}`, source = sourceForPath(href)!, edition = translatedReference(href, lang);
    const summary = source.blocks.findIndex((b) => b.kind === "summary"), blocks = lang === "en" ? source.blocks : edition?.state === "ready" ? edition.translation.blocks : [];
    return { href, title: referenceTitle(source, lang), dek: blocks[summary]?.text };
  });
  return (
    <section id="communities" aria-labelledby="communities-h">
      <h2 id="communities-h" className="sec-h">{sectionTitle("/communities", lang)}</h2>
      <ul className="cl">{rows.map((r) => <li key={r.href}><h3><Link href={editionPath(r.href, lang)!}>{r.title}</Link></h3>{r.dek && <p>{r.dek}</p>}</li>)}</ul>
    </section>
  );
}
