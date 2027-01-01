# Dayhue

A colourful personal log for exercise and health. Every active day gets filled with the colour of what you did.

- Log squats, strength, running, gym, stretching and more, or add your own activities.
- Record illness, injury and rest days, including ongoing ones.
- See totals by week, month, quarter, year and all time, with a year calendar, targets and milestones.
- Back up, restore or export your log.

## Where it runs

The live app is a private Claude artifact. It saves through Claude's built-in storage (`claude.use("db")`), so
`index.html` opened anywhere else, GitHub Pages included, shows the design but can't save. Running it elsewhere
needs a storage and login layer in place of the one in `start()`, `merge()` and "Delete everything" in `src/app.js`.

No personal health data is kept in this repository. The tests use invented entries.

## Change it

| Path | What it holds |
|---|---|
| `src/head.html` | Title, description and font |
| `src/style.css` | Design and colours |
| `src/body.html` | Page structure |
| `src/app.js` | Everything the app does |
| `src/versions.json` | Version history, shown in Options; also makes `CHANGELOG.md` |
| `icons/` | App icon as SVG and PNG |
| `index.html` | Generated from `src/`; don't edit it directly |

```
python3 build.py                 # rebuild index.html
npm install
npx playwright install chromium  # first time only
npm test                         # screenshots go to tests/out/
```

For each new version, add an entry at the top of `src/versions.json`, rebuild, and put the version number in the commit message.

Pushing here doesn't update the live app: the new `index.html` also has to be published to the artifact.

## How entries are stored

One document per month (`2027-01`), each holding its entries by id, plus a `settings` document for the weekly goal,
targets, custom activities and the activities shown on Today. Keep these names when changing the code, so existing
entries still load.
