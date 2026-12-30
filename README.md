# israelielection.org

An English-language reference on Israel's October 27, 2026 election. Plan: [docs/00-PLAN.md](docs/00-PLAN.md).
Build log: [docs/planning/2026-10-04-site/STATE.md](docs/planning/2026-10-04-site/STATE.md).

## Data
Everything the site shows lives in `data/*.json`, so every change is a reviewable commit:

- `parties.json`: party profiles (who, voters, six issue axes, list names, pledges, quotes, bios). Every item carries its source.
- `polls.json`: polls. A party missing from `results` was not reported separately; `combined` holds seats a pollster gave only for a group. `inAverage: false` polls (Channel 14) are shown but not averaged.
- `next-election-polls.json`: seat polls taken since the October 27, 2026 election, for `/polls-now`. Apart from `polls.json`, which is frozen. `.github/workflows/next-polls.yml` adds what it finds on Wikipedia once a day; other polls are entered by hand, with `sources`.
- `final-result.json`: the certified 2026 result: votes and seats by list, turnout, the committee's approval. `/results` leads with it.
- `government-in-office.json`: the sworn-in government: factions as they sit now, agreement deadlines, disputes and the legal ways it could end. Checked by hand; update `checked` and each step's `status` together.
- `tension-map.json`: which side each governing party takes in each dispute, for the tension map. A party with no clear position is left out of the row.
- `pledge-rules.json`: Coalition Builder warnings as declarative rules.

## Develop
```
npm install
npm run dev        # http://localhost:3000
npm test           # unit + data-integrity tests
npm run build
```
Node 22+. Deploys to Vercel on push to `main`.
