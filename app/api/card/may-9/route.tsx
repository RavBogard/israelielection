import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { budgetStands, cleanRun, endingOf, game, headline, lawVotes, scoreLine, UNITS } from "@/lib/may-9";
import { INK, INK2, OgNameplate, PAPER, SIZE, TEXT, ogFonts } from "@/lib/og";
import { partyColor, partyInk, partyStroke } from "@/lib/party-colors";

export const dynamic = "force-dynamic";
const W = 1072, SCALE = 72;

/** The share card for "Get to May 9": the result and its vote, or before a game the December votes a player starts from. */
export async function GET(req: NextRequest) {
  const asked = cleanRun(req.nextUrl.searchParams.get("run")), end = endingOf(asked), run = end ? asked : "";
  const votes = end?.by === "law" ? lawVotes(run)! : Object.fromEntries(Object.entries(budgetStands(run)).map(([k, v]) => [k, v.vote]));
  const row = (vote: "for" | "against", label: string) => {
    const mine = UNITS.filter((u) => votes[u.id] === vote), total = mine.reduce((n, u) => n + u.seats, 0);
    return (
      <div style={{ display: "flex", flexDirection: "column", marginTop: 20 }}>
        <div style={{ display: "flex", alignItems: "baseline", fontFamily: "Public Sans", fontWeight: 600, fontSize: 26, color: TEXT }}>
          <div style={{ display: "flex" }}>{label}</div>
          <div style={{ display: "flex", marginLeft: 12, fontFamily: "Frank Ruhl Libre", fontWeight: 700, fontSize: 48, lineHeight: 1, color: INK }}>{String(total)}</div>
        </div>
        <div style={{ display: "flex", marginTop: 8 }}>
          {mine.map((u) => (
            <div key={u.id} style={{ display: "flex", alignItems: "center", width: (u.seats / SCALE) * W - 2, height: 58, marginRight: 2, paddingLeft: u.seats >= 5 ? 10 : 0, background: partyColor(u.list), border: `1px solid ${partyStroke(u.list, "light")}`, color: partyInk(u.list), fontWeight: 700, fontSize: 28 }}>{u.seats >= 5 ? String(u.seats) : ""}</div>
          ))}
        </div>
      </div>
    );
  };
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: PAPER, color: INK, padding: "48px 64px 44px", fontFamily: "Frank Ruhl Libre" }}>
        <div style={{ display: "flex", fontSize: 92, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.02em" }}>{headline(run)}</div>
        <div style={{ display: "flex", fontSize: 30, lineHeight: 1.3, color: TEXT, marginTop: 14 }}>{end ? `As Eisenkot, in a game. ${scoreLine(end)} Can you do better?` : "You are Eisenkot. Can you pass a budget before the Knesset dissolves?"}</div>
        {row("for", "For")}
        {row("against", "Against")}
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: "auto" }}>
          <OgNameplate scale={0.7} />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", fontFamily: "Public Sans", fontSize: 24 }}>
            <div style={{ display: "flex", fontWeight: 600 }}>israelvotes.org</div>
            <div style={{ display: "flex", fontWeight: 500, color: INK2, marginTop: 4 }}>{end ? `${game.title}: a game, not a forecast` : "A game, not a forecast"}</div>
          </div>
        </div>
      </div>
    ),
    { ...SIZE, fonts: await ogFonts(), headers: { "Cache-Control": "public, max-age=0, s-maxage=3600" } },
  );
}
