# Vote day

On the day of a big vote, and the day after, the home page's 120 seats and the Coalition Builder open on it, in every
language. `lib/vote-day.ts` decides, from `data/calls.json`. Two votes are listed: the service law and the 2027 budget.
Both mean the final reading, not an earlier one.

1. **When the Knesset announces the day**, put it in `day` (YYYY-MM-DD, Israel). Confirm it with the Knesset's agenda or
   two news outlets first. If the vote moves, change `day`. Nothing shows before that day begins in Israel.
2. **That evening**, once the vote is held, run the "Knesset members, votes and meetings" workflow by hand on `main`:
   GitHub starts scheduled runs hours late. When the vote is in `data/knesset-votes.json`, put its `id` in `vote`. Take the
   final vote on the whole bill (`kind` is `final`), and check its totals against a news report. The home page, the
   Builder and Call the vote then show the result, and the vote joins the strip of dates by itself.
3. **Do not also add the vote by hand** in `lib/hall/build.ts`. Sent links use the address it gets here
   (`/seats/draft-law-vote`, `/seats/budget-vote`).
4. Then update the rest: the date's `status` in `data/government-in-office.json`, `data/bills.json`, and any sentence on
   the site that says the vote is still ahead.
5. If the day passes with no vote, set `day` back to `null`, or to the new day. `lapsed` is only for the promised last day
   passing with no vote at all.

To rehearse, set `day` to today on your own machine, run the site and open `/`, `/coalition-builder` and `/he`.
