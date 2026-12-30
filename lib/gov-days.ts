/** Day arithmetic for the government infographics, free of data so client components can import it. */
const DAY = 86_400_000;
const noon = (iso: string) => Date.parse(`${iso}T12:00:00Z`);
/** Whole days from one calendar date to another; negative when `to` is earlier. */
export const daysBetween = (from: string, to: string) => Math.round((noon(to) - noon(from)) / DAY);
export const plusDays = (iso: string, n: number) => new Date(noon(iso) + n * DAY).toISOString().slice(0, 10);
/** Today on the Israeli calendar, YYYY-MM-DD. */
export const todayInIsrael = (at: number = Date.now()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(at);
