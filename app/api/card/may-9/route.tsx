import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { CARD_WORDS } from "@/components/may-9/words";
import { pageText } from "@/lib/i18n/page-text";
import { budgetStands, cardLang, cleanRun, endingOf, headline, lawVotes, scoreLine, UNITS } from "@/lib/may-9";
import { INK, INK2, OgNameplate, PAPER, SIZE, TEXT, ogFonts } from "@/lib/og";
import { visualOrder } from "@/lib/og-rtl";
import { partyColor, partyInk, partyStroke } from "@/lib/party-colors";

export const dynamic = "force-dynamic";
const W = 1072, SCALE = 72;

/** The share card for "Get to May 9": the result and its vote, or before a game the December votes a player starts from. Hebrew is mirrored and put in visual order by hand, because Satori cannot lay it out. */
export async function GET(req: NextRequest) {
  const asked = cleanRun(req.nextUrl.searchParams.get("run")), end = endingOf(asked), run = end ? asked : "";
  const asLang = req.nextUrl.searchParams.get("lang"), lang = cardLang(asLang === "he" || asLang === "de" || asLang === "fr" ? asLang : "en"), he = lang === "he", t = pageText(lang);
  const say = (s: string) => (he ? visualOrder(s) : s), flow = he ? ("row-reverse" as const) : ("row" as const), side = he ? "flex-end" : "flex-start", sans = he ? "Frank Ruhl Libre" : "Public Sans";
  const title = headline(run, t), size = title.length > 38 ? 56 : title.length > 34 ? 60 : title.length > 26 ? 76 : 92;
  const votes = end?.by === "law" ? lawVotes(run)! : Object.fromEntries(Object.entries(budgetStands(run)).map(([k, v]) => [k, v.vote]));
  const row = (vote: "for" | "against", label: string) => {
    const mine = UNITS.filter((u) => votes[u.id] === vote), total = mine.reduce((n, u) => n + u.seats, 0);
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: side, marginTop: 20 }}>
        <div style={{ display: "flex", flexDirection: flow, alignItems: "baseline", fontFamily: sans, fontWeight: he ? 700 : 600, fontSize: 26, color: TEXT }}>
          <div style={{ display: "flex" }}>{say(label)}</div>
          <div style={{ display: "flex", margin: "0 12px", fontFamily: "Frank Ruhl Libre", fontWeight: 700, fontSize: 48, lineHeight: 1, color: INK }}>{String(total)}</div>
        </div>
        <div style={{ display: "flex", flexDirection: flow, marginTop: 8 }}>
          {mine.map((u) => (
            <div key={u.id} style={{ display: "flex", flexDirection: flow, alignItems: "center", width: (u.seats / SCALE) * W - 2, height: 58, marginRight: 2, padding: u.seats >= 5 ? "0 10px" : 0, background: partyColor(u.list), border: `1px solid ${partyStroke(u.list, "light")}`, color: partyInk(u.list), fontWeight: 700, fontSize: 28 }}>{u.seats >= 5 ? String(u.seats) : ""}</div>
          ))}
        </div>
      </div>
    );
  };
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: PAPER, color: INK, padding: "48px 64px 44px", fontFamily: "Frank Ruhl Libre" }}>
        <div style={{ display: "flex", justifyContent: side, whiteSpace: "nowrap", fontSize: size, fontWeight: 700, lineHeight: 1, letterSpacing: he ? 0 : "-0.02em" }}>{say(title)}</div>
        <div style={{ display: "flex", justifyContent: side, fontSize: 30, lineHeight: 1.3, color: TEXT, marginTop: 14, ...(he ? { whiteSpace: "nowrap" as const } : {}) }}>{say(end ? t(CARD_WORDS.result, scoreLine(end, t)) : t(CARD_WORDS.ask))}</div>
        {row("for", t("For"))}
        {row("against", t("Against"))}
        <div style={{ display: "flex", flexDirection: flow, alignItems: "flex-end", justifyContent: "space-between", marginTop: "auto" }}>
          <OgNameplate scale={0.7} />
          <div style={{ display: "flex", flexDirection: "column", alignItems: he ? "flex-start" : "flex-end", fontFamily: "Public Sans", fontSize: 24 }}>
            <div style={{ display: "flex", fontWeight: 600 }}>israelvotes.org</div>
            <div style={{ display: "flex", fontFamily: sans, fontWeight: 500, color: INK2, marginTop: 4 }}>{say(t(CARD_WORDS.not))}</div>
          </div>
        </div>
      </div>
    ),
    { ...SIZE, fonts: await ogFonts(), headers: { "Cache-Control": "public, max-age=0, s-maxage=3600" } },
  );
}
