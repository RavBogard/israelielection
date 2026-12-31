# The weekly edition

Each Thursday an edition is written, checked and published on the site, and no person reads it first. It goes on the
site only. **It never goes out by email**: automatic editions keep `"approved": null`, and the email needs a date there.
Never set `approved`, and never touch `lib/weekly-switch.ts`.

An edition that cannot be confirmed is held back. No edition is better than a wrong one, and a shorter one is better
than a doubtful one: drop an item before you stretch a source.

## Write it

One file, `data/weekly/YYYY-MM-DD.json`, named for the Thursday. Copy the shape of `2026-12-31.json`; the types are in
`lib/weekly.ts`.

- `from` is the day after the last edition's `to`. If an edition was held back, start eight days back at most.
  `to` is Wednesday, or Thursday if the vote record was read that day.
- `seats`: one to three recorded votes from `data/knesset-votes.json`, with a title and a sentence or two each. Any count
  besides the vote's own totals goes in `counts`, so that it can be counted again. If the record has votes that week,
  the edition shows at least one. If it has none, leave `seats` out.
- `sections`: one section, "Three things that happened" (or "Two", or "One"), with that many items.
- `next`: the next date that matters, with `about: true` if the day is an estimate, and `moment` if the 120 seats have
  one for it (`lib/hall/moments.ts`).
- `question`: one question to talk about, which takes no side.

Voice: strictly neutral. Plain, full sentences. The government's case and the opposition's case get the same care. No
odds, no forecasts, no adjectives that judge. Say "reportedly" and name the outlet when a fact rests on unnamed
sources. Say "the Knesset" or "the 120 seats", never "hall". American readers come first, so explain what a reader
outside Israel would not know.

## Source it

Each item, and the next date, needs two independent outlets, or one official record (a `gov.il` address, the Knesset's
included). Two outlets that repeat one agency report or one another count as one: look for a second that did its own
reporting. Look at both Hebrew and English reporting.

Each source has `name`, `date` (when it was published), `url`, `says` (the exact words that carry the fact, 20 to 300
characters, in the language of the page) and `read` (the Thursday). Every figure in an item has to be in one of its
quotations.

## Check it

1. Write the draft. Then set it aside and open every source again, one by one. Compare each name, figure, date, office
   and quotation with the page itself, not with your notes. A summary of a page is not the page: ask for the exact words.
2. Search for later news on each item, up to that hour, including denials and corrections. Compare with the site's own
   record: `data/government-in-office.json`, `data/timeline-26.json`, `data/bills.json`.
3. Anything you cannot confirm comes out. If sources disagree, say so in the item with both sourced, or leave it out.
4. Only now set `"checked"` and each `"read"` to the day. They mean that this second reading was done.
5. `node scripts/weekly-gate.mjs data/weekly/YYYY-MM-DD.json`. Fix the edition, never the check. If the check is truly
   wrong, hold the edition back and report it.

## Publish it, or hold it back

Run `npm test`, the types and lint. Build with `ELECTION_LIFECYCLE_ENABLED=true`, look at the page at phone width, open a
pull request with the edition alone, and merge once `check` passes. Then confirm `/news/YYYY-MM-DD` and the link on the
home page.

Hold it back if no item is confirmed, if the vote record was not read that week, or if the check fails and
cannot be put right honestly. Nothing is merged, and the last edition stays up under its own dates. If a day's delay
would settle it, try once more on Friday morning, dated Friday. Then wait for the next Thursday.

If a published edition turns out to be wrong, correct it the same day and add the correction to the corrections page.
