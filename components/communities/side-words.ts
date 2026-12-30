import type { Camp } from "@/lib/camps";

export const SIDE: Record<Camp, string> = { coalition: "Coalition parties", byachad: "B'Yachad", raam: "Ra'am", jl: "Joint List", opposition: "Opposition parties" };
export const ROLE = { coalition: "in the coalition", byachad: "whose members have since split", raam: "supports it from outside", jl: "abstained on it", opposition: "in opposition" } as const;
export const NO_ROLE = "outside the Knesset";
export const SIDES_NOTE = "How {0} towns voted, not how the whole community voted: {1}. 2022 votes are grouped by where each party's successor stands today. B'Yachad's 2026 votes are shown apart: six of the members it elected joined Yashar!, five sit in the coalition as Yesh Atid, and Naftali Bennett is in opposition. Yesh Atid ran alone in 2022, so its votes that year count with the coalition. Source: Central Elections Committee files by locality.";
