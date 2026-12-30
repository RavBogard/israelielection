import type { CSSProperties } from "react";
import type { Vote } from "@/lib/government-endings";
import type { PageText } from "@/lib/i18n/page-text-client";
import { partyColor, partyInk, strokeVars } from "@/lib/party-colors";
import { UNITS } from "@/lib/may-9";
import "@/components/party-stroke.css";

const ROWS: { vote: Vote; label: string }[] = [{ vote: "for", label: "For" }, { vote: "against", label: "Against" }, { vote: "abstain", label: "Abstain" }];
/** The longest a row gets, so that a bar keeps its scale as the reader changes the votes. */
const SCALE = 72;

/** One vote as three rows on one scale: the longer of the first two wins. Party colours, with every block named in words under its row. */
export default function VoteBars({ votes, label, t, sep }: { votes: Record<string, Vote>; label: string; t: PageText; /** Between two names. */ sep: string }) {
  return (
    <dl className="m9-bars" aria-label={label}>
      {ROWS.map(({ vote, label: row }) => {
        const mine = UNITS.filter((u) => votes[u.id] === vote), total = mine.reduce((n, u) => n + u.seats, 0);
        if (!total && vote === "abstain") return null;
        return (
          <div key={vote} className={`m9-row ${vote}`}>
            <dt>{t(row)} <b>{total}</b></dt>
            <dd>
              <span className="m9-bar" aria-hidden="true">
                {mine.map((u) => <i key={u.id} className="pstroke" style={{ inlineSize: `${(u.seats / SCALE) * 100}%`, "--pc": partyColor(u.list), color: partyInk(u.list), ...strokeVars(u.list) } as CSSProperties} title={`${t(u.name)} ${u.seats}`}>{u.seats >= 5 && <span>{u.seats}</span>}</i>)}
              </span>
              <span className="m9-names">{mine.map((u, i) => <span key={u.id}>{i > 0 && sep}<span className="m9-n"><i className="pstroke" style={{ "--pc": partyColor(u.list), ...strokeVars(u.list) } as CSSProperties} aria-hidden="true" />{t(u.name)} {u.seats}</span></span>)}</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
