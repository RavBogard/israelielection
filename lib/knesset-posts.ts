/**
 * Who holds which office and committee seat now, from data/knesset-posts.json, which the daily Knesset job writes from
 * the same open data feed as the members and votes (lib/knesset-posts-feed.ts). `people` is the ministers who hold no
 * seat in this Knesset; their English names and factions are entered by hand and kept by the job.
 */
import postsJson from "@/data/knesset-posts.json";

export type OfficeRole = "pm" | "actingPm" | "alternatePm" | "deputyPm" | "minister" | "deputy";
export type HouseRole = "speaker" | "deputySpeaker" | "oppositionLeader" | "coalitionChair" | "factionChair";
export type SeatRole = "chair" | "member" | "substitute" | "observer";
export type CommitteeKind = "main" | "special" | "joint" | "sub";
export type KnessetPosts = {
  checked: string; electionId: string; government: number;
  people: { id: number; name: string; he: string; faction: string | null }[];
  ministries: { id: number; he: string }[];
  offices: { person: number; role: OfficeRole; ministry: number; title: string; from: string }[];
  house: { member: number; role: HouseRole; from: string }[];
  committees: { id: number; he: string; kind: CommitteeKind; parent: number | null }[];
  seats: { member: number; committee: number; role: SeatRole; from: string }[];
};
export const posts = postsJson as KnessetPosts;
