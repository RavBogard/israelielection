"use client";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { EMBEDS } from "@/lib/i18n/embeds";
import { textFrom, type PageDict } from "@/lib/i18n/page-text-client";
import { PICKER_WORDS } from "./picker-words";
import { countShare } from "@/lib/usage";
import { embedCode, ORIGIN, widgetPath, type Theme } from "@/lib/widgets";

type Picture = { src: string; page: string };
export type Choice = { id: string; title: string; text: string; height: number; items: { id: string; label: string; title: string; picture?: Picture }[]; /** The same facts as a picture, for email; an item's own comes first. */ picture: Picture | null };

function CopyBox({ label, note, code, words: w }: { label: string; note: string; code: string; words: { copy: string; copied: string; copyFailed: string } }) {
  const [state, setState] = useState<{ code: string; ok: boolean } | null>(null), now = state?.code === code ? state : null;
  const copy = () => navigator.clipboard.writeText(code).then(() => { countShare("embed"); setState({ code, ok: true }); }, () => setState({ code, ok: false }));
  return (
    <div className="embed-code">
      <div className="bar"><h3 className="lbl">{label}</h3><button type="button" onClick={copy} aria-live="polite">{now?.ok ? w.copied : w.copy}</button></div>
      <p className="wp-note">{note}</p>
      {now && !now.ok && <p className="wp-note" role="status">{w.copyFailed}</p>}
      <pre dir="ltr" tabIndex={0}><code>{code}</code></pre>
    </div>
  );
}

/** Choose a widget, see it live, copy what puts it on a page. /widgets?w=vote&item=46978 opens on one, from the link under every widget. */
export default function WidgetPicker({ choices, dict, lang }: { choices: Choice[]; dict: PageDict; lang: Lang }) {
  const tx = textFrom(dict), w = Object.fromEntries(Object.entries(PICKER_WORDS).map(([k, s]) => [k, tx(s)])) as Record<keyof typeof PICKER_WORDS, string>;
  const [picked, setPicked] = useState({ id: choices[0].id, item: choices[0].items[0]?.id ?? null }), [theme, setTheme] = useState<Theme>("light"), [fit, setFit] = useState<number | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const c = choices.find((x) => x.id === picked.id)!, item = c.items.find((i) => i.id === picked.item) ?? c.items[0], path = widgetPath(c.id, item?.id ?? null, lang, theme), title = item?.title ?? c.title, picture = item?.picture ?? c.picture;
  useEffect(() => {
    const q = new URLSearchParams(location.search), asked = choices.find((x) => x.id === q.get("w"));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is known only in the browser; the page itself is kept ready for everyone
    if (asked) setPicked({ id: asked.id, item: asked.items.find((i) => i.id === q.get("item"))?.id ?? asked.items[0]?.id ?? null });
    const size = (e: MessageEvent) => { if (e.source === frame.current?.contentWindow && e.data?.source === "israelvotes") setFit(e.data.height); };
    window.addEventListener("message", size);
    frame.current?.contentWindow?.postMessage({ source: "israelvotes" }, "*");
    return () => window.removeEventListener("message", size);
  }, [choices]);
  return (
    <div className="wp" data-testid="widget-picker">
      <div className="wp-set">
        <fieldset>
          <legend>{w.choose}</legend>
          {choices.map((x) => (
            <label key={x.id} className="wp-kind"><input type="radio" name="widget" checked={x.id === c.id} onChange={() => { setPicked({ id: x.id, item: x.items[0]?.id ?? null }); setFit(null); }} /><span><b>{x.title}</b> {x.text}</span></label>
          ))}
        </fieldset>
        {c.items.length > 1 && <label className="wp-item"><span>{w.which}</span><select value={item.id} onChange={(e) => setPicked({ id: c.id, item: e.target.value })}>{c.items.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}</select></label>}
        <fieldset className="wp-theme">
          <legend>{w.colors}</legend>
          {(["light", "dark", "auto"] as const).map((x) => <button key={x} type="button" aria-pressed={theme === x} onClick={() => setTheme(x)}>{w[x]}</button>)}
        </fieldset>
      </div>
      <div className="wp-out">
        <h2 className="sr-only">{w.preview}</h2>
        <iframe key={path} ref={frame} src={path} title={title} style={{ blockSize: fit ?? c.height }} />
        <CopyBox label={w.code} note={w.codeNote} code={embedCode(path, c.height, title)} words={EMBEDS[lang]} />
        <CopyBox label={w.wp} note={w.wpNote} code={ORIGIN + path} words={EMBEDS[lang]} />
        {picture && <CopyBox label={w.mail} note={w.mailNote} code={`<a href="${ORIGIN}${picture.page}?utm_source=newsletter&amp;utm_medium=picture"><img src="${ORIGIN}${picture.src}" width="600" alt="${title.replace(/"/g, "&quot;")}" style="max-width:100%;height:auto;border:0"></a>`} words={EMBEDS[lang]} />}
      </div>
    </div>
  );
}
