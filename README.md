# israelielection.org

An English-language reference on Israel's October 27, 2026 election. Plan: [docs/00-PLAN.md](docs/00-PLAN.md).
Build log: [docs/planning/2026-10-04-site/STATE.md](docs/planning/2026-10-04-site/STATE.md).

## Data
Everything the site shows lives in `data/*.json`, so every change is a reviewable commit:

- `parties.json`: party profiles (who, voters, six issue axes, list names, pledges, quotes, bios). Every item carries its source.
- `polls.json`: polls. A party missing from `results` was not reported separately; `combined` holds seats a pollster gave only for a group. `inAverage: false` polls (Channel 14) are shown but not averaged.
- `next-election-polls.json`: seat polls taken since the October 27, 2026 election, for `/government/how-it-could-end#polls`. Apart from `polls.json`, which is frozen. `.github/workflows/next-polls.yml` adds what it finds on Wikipedia once a day; other polls are entered by hand, with `sources`.
- `final-result.json`: the certified 2026 result: votes and seats by list, turnout, the committee's approval. `/results` leads with it.
- `government-in-office.json`: the sworn-in government: factions as they sit now, agreement deadlines, disputes and the legal ways it could end. Checked by hand; update `checked` and each step's `status` together.
- `party-roles.json`, `opposition.json`, `timeline-26.json`: what each party does now and what became of its campaign pledges (a pledge with a `rule` also shows in the Coalition Builder), the camps outside the government, and the events since the October 27 vote. Checked by hand; seats come from the government and result records. English only. The older `timeline.json` stays as it is because its translations are tied to that exact text.
- `coalition-agreements.json`: the agreements clause by clause, and their dated promises. A promise already dated in `government-in-office.json` is named by `step` and takes its date and status from there.
- `weekly/`: the weekly summary, one file an issue. Only an issue with an `approved` date reaches the site, the feed and the email; `WEEKLY_DRAFTS=1 npm run dev` shows drafts. A push to main with a new approved issue emails it (`.github/workflows/weekly-summary.yml`).
- `knesset-agenda.json`: the committee meetings the Knesset has announced, for `/this-week`, refreshed twice a day by the same workflow as the votes. `knesset-agenda-notes.json` holds the hand-written English notes, keyed by the Knesset's session id; a meeting with no note gets its subject from the words in its title (`lib/knesset-agenda.ts`).
- `knesset-members.json`, `knesset-votes.json`: everyone who has sat in this Knesset and every vote on a whole item since the government took office, from the Knesset's open data feed. `.github/workflows/knesset-votes.yml` refreshes both daily. By hand: a newcomer's English `name`, new votes' titles in `lib/i18n/knesset.ts`, and the `faction` of anyone the feed still lists under B'Yachad. Faction sizes must match `government-in-office.json`, or the refresh stops.
- `tension-map.json`: which side each governing party takes in each dispute, for the tension map. A party with no clear position is left out of the row.
- `pledge-rules.json`: Coalition Builder warnings as declarative rules.
- `government-endings.json`: how the government could end (`/government/how-it-could-end`): vote examples, legal routes and calendar. It reads seats and dates from `government-in-office.json`; a new or split faction needs a vote in every example, and the tests say so.

## Develop
```
npm install
npm run dev        # http://localhost:3000
npm test           # unit + data-integrity tests
npm run build
```
Node 22+. Deploys to Vercel on push to `main`.
