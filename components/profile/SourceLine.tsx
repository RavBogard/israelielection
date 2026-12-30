import { mediumDate } from "@/lib/format";
import type { GovSource } from "@/lib/government-in-office";

/** A dated source line under a statement: outlet, then the day it was published. */
export default function SourceLine({ list }: { list: GovSource[] }) {
  return (
    <p className="fig-src">
      {list.map((s, i) => <span key={s.url}>{i > 0 && "; "}<a href={s.url}>{s.name}</a>{s.date && <>, {mediumDate(s.date)}</>}</span>)}
    </p>
  );
}
