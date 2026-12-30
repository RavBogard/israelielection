import Link from "next/link";
import { COMMUNITY_TOWNS } from "@/lib/communities-2026";
import { communityClauses } from "@/lib/partner-voters";
import CommunitySides from "./CommunitySides";
import "./government-voters.css";

/** A community page's opening block: how its towns voted by side of the government, and the agreement clauses that bear on it. */
export default function CommunityGovernment({ slug }: { slug: string }) {
  if (!(slug in COMMUNITY_TOWNS)) return null;
  const clauses = communityClauses(slug);
  return (
    <section className="gv gv-community" aria-labelledby="gvc-h">
      <h2 id="gvc-h">These voters and the government</h2>
      <CommunitySides slug={slug} />
      {clauses.length > 0 && (
        <>
          <h3>In the coalition agreements</h3>
          <dl>
            {clauses.map((c) => (
              <div key={c.id}>
                <dt>{c.title}</dt>
                <dd>{c.text} <span className="fig-src">{c.links.map((l, i) => <span key={l.label}>{i > 0 && "; "}<a href={l.url}>{l.label}</a></span>)}{c.sources.map((s) => <span key={s.url}>; <a href={s.url}>{s.name}</a></span>)}</span></dd>
              </div>
            ))}
          </dl>
          <p className="fig-note"><Link href="/government/agreements">All the clauses, and which promises have been kept</Link></p>
        </>
      )}
    </section>
  );
}
