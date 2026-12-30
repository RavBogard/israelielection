/**
 * The final result of the 2026 election, from data/final-result.json: checked by hand against the Central Elections
 * Committee's locality file (5,691,426 valid votes) and the seats the committee certified. /results leads with it from
 * the day the committee approved it, whether or not the automatic record has recognised the certification.
 */
import data from "@/data/final-result.json";

export type FinalResult = {
  checked: string; election: string; certified: string;
  approval: { for: number; against: number; abstained: number; source: { name: string; date: string; url: string } };
  eligible: number; valid: number; invalid: number;
  /** The lists the site tracks; the rest of the valid votes went to lists below the threshold. */
  lists: { id: string; votes: number; seats: number }[];
};

export const finalResult = data as FinalResult;

export const isFinal = (today: string, r: FinalResult = finalResult) => today >= r.certified;
/** Everyone who voted: valid and invalid ballots. */
export const votersOf = (r: FinalResult = finalResult) => r.valid + r.invalid;
/** Valid votes for lists the site does not track. */
export const otherVotes = (r: FinalResult = finalResult) => r.valid - r.lists.reduce((n, l) => n + l.votes, 0);
/** Valid votes that won no seat. */
export const votesWithoutSeats = (r: FinalResult = finalResult) => r.valid - r.lists.filter((l) => l.seats > 0).reduce((n, l) => n + l.votes, 0);
