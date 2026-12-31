"use client";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { textFrom, type PageDict } from "@/lib/i18n/page-text-client";
import { countShare } from "@/lib/usage";
import { embedCode, ORIGIN, widgetPath, type Theme } from "@/lib/widgets";
import { PICKER_WORDS } from "./picker-words";

type Picture = { src: string; page: string };
export type Choice = { id: string; title: string; text: string; height: number; items: { id: string; label: string; title: string; picture?: Picture }[]; /** The same facts as a picture, for email; an item's own comes first. */ picture: Picture | null };
type Words = Record<keyof typeof PICKER_WORDS, string>;
type Copied = { text: string; ok: boolean } | null;

/** One widget, live, with everything an editor needs beside it. The frame loads when it nears the screen. */
function Exhibit({ c, asked, w, lang }: { c: Choice; /** The item an address asked for. */ asked: string | null; w: Words; lang: Lang }) {
  const [own, setOwn] = useState<string | null>(null), [theme, setTheme] = useState<Theme>("light"), [fit, setFit] = useState<number | null>(null), [done, setDone] = useState<Copied>(null), frame = useRef<HTMLIFrameElement>(null);
  const item = c.items.find((i) => i.id === (own ?? asked)) ?? c.items[0], path = widgetPath(c.id, item?.id ?? null, lang, theme), title = item?.title ?? c.title, picture = item?.picture ?? c.picture;
  const code = embedCode(path, c.height, title), address = ORIGIN + path, mail = picture && `<a href="${ORIGIN}${picture.page}?utm_source=newsletter&amp;utm_medium=picture"><img src="${ORIGIN}${picture.src}" width="600" alt="${title.replace(/"/g, "&quot;")}" style="max-width:100%;height:auto;border:0"></a>`;
  useEffect(() => {
    const size = (e: MessageEvent) => { if (e.source === frame.current?.contentWindow && e.data?.source === "israelvotes") setFit(e.data.height); };
    window.addEventListener("message", size);
    frame.current?.contentWindow?.postMessage({ source: "israelvotes" }, "*");
    return () => window.removeEventListener("message", size);
  }, []);
  const copy = (text: string) => navigator.clipboard.writeText(text).then(() => { countShare("embed"); setDone({ text, ok: true }); }, () => setDone({ text, ok: false }));
  const button = (text: string, label: string, className?: string) => <button type="button" className={className} onClick={() => copy(text)} aria-live="polite">{done?.ok && done.text === text ? w.copied : label}</button>;
  const box = (label: string, text: string, note?: string) => <div className="wg-box"><div><h4>{label}</h4>{button(text, w.copyCode === label ? label : w.copyCode)}</div>{note && <p>{note}</p>}<pre dir="ltr" tabIndex={0}><code>{text}</code></pre></div>;
  return (
    <section className="wg" id={`w-${c.id}`} aria-labelledby={`wt-${c.id}`}>
      <div className="wg-say">
        <h3 id={`wt-${c.id}`}>{c.title}</h3>
        <p>{c.text}</p>
        {c.items.length > 1 && <label className="wg-item"><span>{w.which}</span><select value={item.id} onChange={(e) => setOwn(e.target.value)}>{c.items.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}</select></label>}
        <div className="wg-copy">{button(code, w.copyCode, "main")}{button(address, w.copyWp)}</div>
        {done && !done.ok && <p role="status">{w.failed}</p>}
        <details>
          <summary>{w.more}</summary>
          <div className="wg-theme" role="group" aria-label={w.colors}>{(["light", "dark", "auto"] as const).map((x) => <button key={x} type="button" aria-pressed={theme === x} onClick={() => setTheme(x)}>{w[x]}</button>)}</div>
          {box(w.code, code)}
          {box(w.wp, address)}
          {mail && box(w.mail, mail, w.mailNote)}
        </details>
      </div>
      <iframe key={path} ref={frame} src={path} title={title} loading="lazy" style={{ blockSize: fit ?? c.height }} />
    </section>
  );
}

/** Every widget, live and one under another, each with its code. /widgets?w=vote&item=46978 opens on one, from the link under every widget. */
export default function WidgetGallery({ choices, dict, lang }: { choices: Choice[]; dict: PageDict; lang: Lang }) {
  const tx = textFrom(dict), w = Object.fromEntries(Object.entries(PICKER_WORDS).map(([k, s]) => [k, tx(s)])) as Words, [asked, setAsked] = useState<{ id: string; item: string | null } | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(location.search), want = q.get("w") === "seats" ? "grid" : q.get("w");
    if (!choices.some((c) => c.id === want)) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is known only in the browser; the page itself is kept ready for everyone
    setAsked({ id: want!, item: q.get("item") });
    document.getElementById(`w-${want}`)?.scrollIntoView();
  }, [choices]);
  return (
    <div className="wgs" data-testid="widget-gallery">
      <p>{w.how}</p>
      <nav aria-label={w.jump}><ul>{choices.map((c) => <li key={c.id}><a href={`#w-${c.id}`}>{c.title}</a></li>)}</ul></nav>
      {choices.map((c) => <Exhibit key={c.id} c={c} asked={asked?.id === c.id ? asked.item : null} w={w} lang={lang} />)}
    </div>
  );
}
