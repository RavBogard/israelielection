import type { OwnWords as Pair } from "@/lib/own-words";
import "./own-words.css";

/** The case for and the case against, each quoted from someone making it, in equal space. English only. */
export default function OwnWords({ pair }: { pair: Pair }) {
  return (
    <section className="ow">
      <h2>Each side in its own words</h2>
      <p>{pair.ask}</p>
      <div className="ow-two">
        {pair.voices.map((v) => (
          <figure key={v.side}><h3>{v.side}</h3><blockquote>“{v.quote}”</blockquote><figcaption><b>{v.who}</b>, {v.role}<br /><a href={v.url}>{v.source}</a></figcaption></figure>
        ))}
      </div>
    </section>
  );
}
