import type { CSSProperties } from "react";
import { COLOR } from "@/lib/hall/colors";
import "./people.css";

export type Look = "solid" | "soft" | "half" | "ghost";
const BODY = "M-.4 .4C-.44 .02-.24-.03 0-.03C.24-.03 .44 .02 .4 .4Q0 .47-.4 .4Z";
export const personColor = (party: string) => ({ "--c": COLOR[party] ?? COLOR.none }) as CSSProperties;

const Shape = ({ ring }: { ring?: boolean }) => <><path d={BODY} /><circle className="h" cy="-.2" r=".2" />{ring && <circle className="ring" r=".52" />}</>;

/** One Knesset member in their party's colour, as in the 120 seats: a head over a pair of shoulders. */
export default function Person({ party, look = "solid", ring, title }: { party: string; look?: Look; /** Circled: left the party's line. */ ring?: boolean; title?: string }) {
  return <svg className={`pp ${look}`} style={personColor(party)} viewBox="-.5 -.5 1 1" aria-hidden="true">{title && <title>{title}</title>}<Shape ring={ring} /></svg>;
}
/** The same person inside a larger drawing. */
export const PersonAt = ({ party, look = "solid", x, y, size, title }: { party: string; look?: Look; x: number; y: number; size: number; title?: string }) => (
  <g className={`pp ${look}`} style={personColor(party)} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${size.toFixed(1)})`}>{title && <title>{title}</title>}<Shape /></g>
);
