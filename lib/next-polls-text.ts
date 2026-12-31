/** The words of the polls under /government/how-it-could-end in each edition. English keeps the sentences of lib/next-polls.ts; the other six fill counted sentences that hold for any number. */
import { mediumDate, shortDate } from "./format";
import { governmentInOffice, seatsOf } from "./government-in-office";
import { locale, type Lang } from "./i18n";
import { pollsterText } from "./i18n/overlay-text";
import { pageText, sourceName } from "./i18n/page-text";
import { coalitionFinding, coalitionIn, countFinding, fieldworkEnd, nextPolls, pollTitle, type NextPoll } from "./next-polls";

const COUNT = {
  none: "Seat polls since the October 27 election: {0}. None was taken since the government was sworn in on December 10.",
  all: "Seat polls since the October 27 election: {0}. All were taken since the government was sworn in on December 10.",
  some: "Seat polls since the October 27 election: {0}. Taken since the government was sworn in on December 10: {1}.",
};
const SEATS = {
  unknown: "The coalition parties hold {0} seats. No poll yet separates them.",
  below: "Every poll that can be compared puts the coalition parties below the {0} seats they hold: {1}",
  above: "Every poll that can be compared puts the coalition parties above the {0} seats they hold: {1}",
  mixed: "The coalition parties hold {0} seats. The polls that can be compared give them {1}",
};
const IMPORTED = "Imported from Wikipedia (revision {0}).";
/** Sentences that the polls held today do not all show, for the translation test. */
export const pollSentences = [...Object.values(COUNT), ...Object.values(SEATS), IMPORTED];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function pollWords(lang: Lang) {
  const t = pageText(lang);
  const list = (xs: (string | number)[]) => new Intl.ListFormat(locale(lang)).format(xs.map(String));
  const name = (n: string) => {
    const known = pollsterText(n, lang).text;
    return known === n ? sourceName(n, lang) ?? n : known;
  };
  return {
    list,
    count(polls: NextPoll[] = nextPolls): string {
      if (lang === "en") return countFinding(polls);
      const after = polls.filter((p) => fieldworkEnd(p) >= governmentInOffice.sworn).length;
      return t(after === 0 ? COUNT.none : after === polls.length ? COUNT.all : COUNT.some, polls.length, after);
    },
    coalition(polls: NextPoll[] = nextPolls): string {
      if (lang === "en") return coalitionFinding(polls);
      const held = seatsOf("coalition"), got = polls.map(coalitionIn).filter((n): n is number => n !== null);
      const key = !got.length ? "unknown" : got.every((n) => n < held) ? "below" : got.every((n) => n > held) ? "above" : "mixed";
      return t(SEATS[key], held, list(got));
    },
    title: (p: { pollster: string; firm: string | null }) => pollTitle({ pollster: name(p.pollster), firm: p.firm && name(p.firm) } as NextPoll),
    pollster: name,
    /** "Dec 7–8, 2026" in the reader's date form; a wording the pattern does not know stays as published. */
    fieldwork({ fieldwork, published }: { fieldwork: string | null; published?: string }): string {
      const text = fieldwork ?? (published ? mediumDate(published, lang) : "");
      const m = lang === "en" ? null : text.match(/^([A-Z][a-z]{2}) (\d{1,2})(?:–(\d{1,2}))?, (\d{4})$/), month = m ? MONTHS.indexOf(m[1]) + 1 : 0;
      if (!m || !month) return text;
      const iso = (d: string) => `${m[4]}-${String(month).padStart(2, "0")}-${d.padStart(2, "0")}`;
      return m[3] ? `${shortDate(iso(m[2]), lang)} – ${mediumDate(iso(m[3]), lang)}` : mediumDate(iso(m[2]), lang);
    },
    note(text: string): string {
      const revision = text.match(/^Imported from Wikipedia \(revision (\d+)\)\.$/);
      return revision ? t(IMPORTED, revision[1]) : t(text);
    },
  };
}
