import Link from "next/link";
import type { IssueSlug } from "@/lib/articles";
import { agreements, SIGNED, signedClauses } from "@/lib/coalition-agreements";
import { AXES } from "@/lib/compare";
import { parties } from "@/lib/data";
import { mediumDate } from "@/lib/format";
import { editionPath, type Lang } from "@/lib/i18n";
import compareText from "@/lib/i18n/compare";
import { partyText } from "@/lib/i18n/overlays";
import { pageText } from "@/lib/i18n/page-text";
import { isUnstated, stanceText } from "@/lib/positions";
import ClauseLinks from "@/components/government/ClauseLinks";
import Loc, { SourceHe } from "./Loc";
import type { MatrixRow, RowText } from "./model";
import SignedPicker from "./SignedPicker";
import "./signed.css";

/** Each governing party's campaign words on the seven issues beside the clauses it then signed. It sets the two side by side and gives no verdict. */
export default function Signed({ rows, text, lang }: { rows: MatrixRow[]; text?: Record<string, RowText>; lang: Lang }) {
  const t = pageText(lang), T = compareText[lang];
  const panel = (id: string) => (
    <>
      <div className="sg-heads" aria-hidden="true"><span /><span>{t("In the campaign")}</span><span>{t("In the agreements it signed")}</span></div>
      <ul className="sg-rows">
        {AXES.map((axis) => {
          const row = rows.find((r) => r.key === axis.key)!;
          const said = row.issue.file.rows.find((r) => r.party === id);
          const words = text ? text[row.key]?.said[id] : stanceText(said);
          const clauses = signedClauses(id, row.page!.split("/").at(-1) as IssueSlug);
          return (
            <li key={axis.key}>
              <h3><Link href={editionPath(row.page!, lang)!}>{T.axes[axis.key]}</Link></h3>
              <div>
                <p className="sg-lab">{t("In the campaign")}</p>
                {words ? <p>{text && isUnstated(said) && T.unstatedPrefix}<Loc v={words} /></p> : <p>{T.noPosition}</p>}
                {said && <p className="fig-src"><SourceHe lang={lang} source={said.source} url={said.url} date={said.date} /></p>}
              </div>
              <div>
                <p className="sg-lab">{t("In the agreements it signed")}</p>
                {clauses.length === 0 && <p>{t("We found no clause on this in the agreements it signed.")}</p>}
                {clauses.map((c) => (
                  <div key={c.id} className="sg-clause">
                    <h4><Link href={`${editionPath("/government/agreements", lang)}#c-${c.id}`}>{t(c.title)}</Link></h4>
                    <p>{t(c.text)}</p>
                    <p className="fig-src"><ClauseLinks refs={c.refs} lang={lang} /></p>
                  </div>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="sg-more"><Link href={editionPath(`/parties/${id}`, lang)!}>{t("This party's coalition pledges, and what became of them")}</Link></p>
    </>
  );
  const list = Object.keys(SIGNED).map((id) => {
    const p = parties.find((x) => x.id === id)!;
    return { id, name: lang === "en" ? p.name : <Loc v={partyText(p, "name", lang)} />, panel: panel(id) };
  });
  return (
    <section id="signed" className="sg" aria-labelledby="signed-h" data-testid="signed">
      <h2 id="signed-h">{t("What they promised, and what they signed")}</h2>
      <p className="sg-lead">{t("Choose a governing party to set its campaign words beside the coalition clauses it signed in December.")}</p>
      <SignedPicker label={t("Governing party")} parties={list} />
      <p className="fig-src">{t("Checked {0}, from machine translations of the published Hebrew.", mediumDate(agreements.checked, lang))} <Link href={editionPath("/government/agreements", lang)!}>{t("All the coalition agreements, and which promises have been kept")}</Link></p>
    </section>
  );
}
