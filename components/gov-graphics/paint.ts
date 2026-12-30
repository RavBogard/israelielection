import type { CSSProperties } from "react";
import { governmentInOffice as g, type Role } from "@/lib/government-in-office";
import { partyColor, partyInk, strokeVars } from "@/lib/party-colors";

/** Drawing order inside a role, so that two lists of a similar colour do not touch. Anything new goes last, by size. */
const ORDER = ["yashar", "yb", "utj", "dem", "yesh-atid", "raam", "jl", "likud", "rz", "shas", "otzma", "bennett", "zehut"];
const rank = (id: string) => (ORDER.indexOf(id) + 1 || ORDER.length + 1);
export const factionsByRole = (r: Role) => g.factions.filter((f) => f.role === r).sort((a, b) => rank(a.id) - rank(b.id) || b.seats - a.seats);
/** The list whose colour a faction wears: its own, or the one it was elected on. */
export const listOf = (f: { id: string; partyId?: string | null }) => f.partyId ?? f.id;
/** Colour says which party, how full the square is says what it does for the government, so neither rests on colour alone.
 * Use on an element with the classes `pstroke` and `gg-<role>` (gov-graphics.css). */
export const paint = (f: { id: string; partyId?: string | null }) => ({ "--pc": partyColor(listOf(f)), "--pc-ink": partyInk(listOf(f)), ...strokeVars(listOf(f)) }) as CSSProperties;
