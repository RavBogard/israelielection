/** The coming committee meetings of the Knesset, from its open data feed. Topics are matched in the Knesset's own Hebrew. */
export type AgendaItem = { id: number; he: string };
export type Meeting = { id: number; committeeId: number; committee: string; at: string; end: string | null; open: boolean; note: string | null; url: string | null; items: AgendaItem[] };
