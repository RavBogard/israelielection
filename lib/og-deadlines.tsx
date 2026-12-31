import { ImageResponse } from "next/og";
import { mediumDate } from "./format";
import { endings, watched } from "./government-endings";
import { GOV_GRAPHICS } from "./i18n/gov-graphics";
import { INK, INK3, LINE, OgNameplate, PAPER, TEXT, ogFonts } from "./og";
import { visualOrder } from "./og-rtl";

/** Lines are broken by hand: Satori cannot lay out Hebrew. */
const WORDS = {
  en: { head: ["Will Israel's", "government last?"], sub: "The dates that could end it", checked: (d: string) => `Checked ${d}`, titles: { raam: ["Ra’am’s reported", "deadline"], "service-law": ["Law on military", "service due"], budget: ["Last day to pass", "the budget"] } },
  he: { head: ["האם הממשלה", "תחזיק מעמד?"], sub: "המועדים שעלולים לסיים את כהונתה", checked: (d: string) => `נבדק ב־${d}`, titles: { raam: ["המועד שרע״ם", "הציבה, לפי דיווח"], "service-law": ["המועד לחוק־יסוד:", "השירות"], budget: ["היום האחרון", "לאישור התקציב"] } },
};

/** The share card of the deadline page. It prints dates, never days left: chat apps keep a card for weeks. */
export async function deadlineCard(lang: "en" | "he", size: { width: number; height: number }, headers?: Record<string, string>) {
  const he = lang === "he", t = WORDS[lang], say = (s: string) => (he ? visualOrder(s) : s), align = he ? "flex-end" : "flex-start", row = he ? "row-reverse" : "row", sans = he ? "Frank Ruhl Libre" : "Public Sans", about = GOV_GRAPHICS[lang].dates.about;
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: PAPER, color: INK, padding: "52px 64px", fontFamily: "Frank Ruhl Libre" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: align, fontSize: 84, fontWeight: 700, lineHeight: 1 }}>
        {t.head.map((l) => <div key={l} style={{ display: "flex", whiteSpace: "nowrap" }}>{say(l)}</div>)}
      </div>
      <div style={{ display: "flex", justifyContent: align, fontFamily: sans, fontWeight: he ? 400 : 500, fontSize: 28, color: TEXT, marginTop: 18 }}>{say(t.sub)}</div>
      <div style={{ display: "flex", flexDirection: row, justifyContent: "space-between", marginTop: 44 }}>
        {watched.map((w) => (
          <div key={w.id} style={{ display: "flex", flexDirection: "column", alignItems: align, width: 336, borderTop: `6px solid ${INK}`, paddingTop: 16 }}>
            <div style={{ display: "flex", whiteSpace: "nowrap", fontWeight: 700, fontSize: 38, lineHeight: 1.15 }}>{say(`${w.step.approx ? `${lang === "en" ? "About" : about} ` : ""}${mediumDate(w.step.date, lang)}`)}</div>
            {(t.titles[w.id as keyof typeof t.titles] ?? []).map((l) => <div key={l} style={{ display: "flex", whiteSpace: "nowrap", fontFamily: sans, fontWeight: he ? 400 : 500, fontSize: 25, lineHeight: 1.35, color: TEXT }}>{say(l)}</div>)}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: row, alignItems: "flex-end", justifyContent: "space-between", marginTop: "auto", paddingTop: 18, borderTop: `1px solid ${LINE}` }}>
        <OgNameplate scale={0.66} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: he ? "flex-start" : "flex-end", fontSize: 18 }}>
          <div style={{ display: "flex", fontFamily: "Public Sans", fontWeight: 600 }}>israelvotes.org</div>
          <div style={{ display: "flex", fontFamily: sans, color: INK3, marginTop: 4 }}>{say(t.checked(mediumDate(endings.checked, lang)))}</div>
        </div>
      </div>
    </div>,
    { ...size, fonts: await ogFonts(), headers },
  );
}
