# israelielection.org

An English-language reference on Israel's October 27, 2026 election. Plan: [docs/00-PLAN.md](docs/00-PLAN.md).
Build log: [docs/planning/2026-10-04-site/STATE.md](docs/planning/2026-10-04-site/STATE.md).

## Data
Everything the site shows lives in `data/*.json`, so every change is a reviewable commit:

- `parties.json`: party profiles (who, voters, six issue axes, list names, pledges, quotes, bios). Every item carries its source.
- `polls.json`: polls. A party missing from `results` was not reported separately; `combined` holds seats a pollster gave only for a group. `inAverage: false` polls (Channel 14) are shown but not averaged.
- `final-result.json`: the certified 2026 result: votes and seats by list, turnout, the committee's approval. `/results` leads with it.
- `government-in-office.json`: the sworn-in government: factions as they sit now, agreement deadlines, disputes and the legal ways it could end. Checked by hand; update `checked` and each step's `status` together.
- `tension-map.json`: which side each governing party takes in each dispute, for the tension map. A party with no clear position is left out of the row.
- `pledge-rules.json`: Coalition Builder warnings as declarative rules.
- `pledge-outcomes.json`: what became of each pledge once the government was sworn in, by rule id. Update with `government-in-office.json`.
- `government-endings.json`: how the government could end (`/government/how-it-could-end`): vote examples, legal routes and calendar. It reads seats and dates from `government-in-office.json`; a new or split faction needs a vote in every example, and the tests say so.

## Develop
```
npm install
npm run dev        # http://localhost:3000
npm test           # unit + data-integrity tests
npm run build
```
Node 22+. Deploys to Vercel on push to `main`.
