# Dayhue

A colourful personal log for exercise and health. Every active day gets filled with the colour of what you did.

- Log squats, strength, running, gym, stretching and more, or add your own activities.
- Record illness, injury and rest days, including ongoing ones.
- See totals by week, month, quarter, year and all time, with a year calendar, targets and milestones.
- Back up, restore or export your log.

## Where it runs

Dayhue is a small web app on Cloudflare Workers, made for one person. The page is static; the log lives in one
Durable Object (SQLite), behind a passcode. It installs to a phone's home screen and works offline: changes are kept on
the device and synced later.

No personal health data is kept in this repository. The tests use invented entries.

## Run your own

```
npm install
npx playwright install chromium     # only for the tests
CLOUDFLARE_ACCOUNT_ID=... npm run deploy
npx wrangler secret put SETUP_CODE  # letters, digits and hyphens; make it long and random
```

Then open `https://<your address>/#setup-<SETUP_CODE>` and choose a passcode.

### Passcode

- A setup link works once. To reset a forgotten passcode, set a new `SETUP_CODE` and open the new link: the log is kept
  and every device is signed out.
- Five wrong tries lock sign-in for 15 minutes. Devices already signed in aren't affected.

## Change it

| Path | What it holds |
|---|---|
| `src/head.html` | Title, description and font |
| `src/style.css` | Design and colours |
| `src/body.html` | Page structure |
| `src/app.js` | Everything the app does |
| `src/store.js` | Saving, syncing, offline queue and the passcode screen |
| `src/sw.js` | Keeps the app on the device so it opens offline |
| `worker/index.js` | The server: passcode, devices and the log |
| `src/energy.js` | Calorie estimates and the figures behind them |
| `src/quotes.json` | Daily quotes, with a gentler set for ill days |
| `src/versions.json` | Version history, shown in Options; also makes `CHANGELOG.md` |
| `public/icons/` | App icon as SVG and PNG |
| `public/index.html`, `public/sw.js` | Generated from `src/`; don't edit them directly |

```
npm run build    # rebuild the page
npm test         # screenshots go to tests/out/
npm run deploy   # put it live
```

For each new version, add an entry at the top of `src/versions.json`, rebuild, and put the version number in the commit message.

Pushing here doesn't update the live app; `npm run deploy` does.

## How entries are stored

One document per month (`2027-01`), each holding its entries by id, plus a `settings` document for the weekly goal, weight,
targets, custom activities and the activities shown on Today. Keep these names when changing the code, so existing
entries still load.
