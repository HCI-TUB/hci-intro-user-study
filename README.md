<!-- Quick start for instructors and contributors. -->

# The Consent Gauntlet

A two-minute HCI teaching exercise. Participants try to read a fictional local news story while declining optional tracking. Two variants let students compare different designs for the same task.

## Run locally

Use Node.js 20.19+ on the 20.x line, or 22.12+. The project uses Node 24 in CI.

```sh
npm install
npm run dev
```

Open the Local URL shown by Vite. Add `?v=a` or `?v=b` to preselect a variant on the facilitator screen. With no variant specified, the default is to alternate by participant count in that browser. Add `?facilitator=1` to focus the participant-code field immediately. Select **Next** to hand off to the participant briefing. The participant selects **Start** when ready.

To run the expanded Variant B, open `?v=b&obnoxious=1`. The flag applies only when the facilitator’s selection resolves to B. Study exports label these runs `b-obnoxious`.

Use participant codes. After reading the article, the participant can submit or skip an optional survey about ease, recall, and their experience. The facilitator results and exports then appear. Data stays in the browser until you export it. Completed summary rows, the most recent code, and the alternation counter are stored locally where supported. Export the current event log before starting the next participant. The demo uses fictional choices and makes no external requests during a production session.

## Production build and tests

```sh
npm run build
npm run preview
```

Open Vite’s preview URL to check the production build at the root. To preview it on a sub-path, stop the first server and run `npm run preview -- --base /consent-gauntlet/`. Open the printed URL ending in `/consent-gauntlet/`. The permanent build setting remains `base: "./"`.

For the Playwright smoke tests, install Python 3 for the standard-library CSV parser and run `npx playwright install chromium` once. Run `npm test` to rebuild and test the app against a local static server mounted at `/consent-gauntlet/`. Screenshots go to `test-results/`.

## Deploy

On GitHub, choose **Settings → Pages → Source → GitHub Actions** once. Push to `main` or run **Deploy to GitHub Pages** from the Actions tab. The fully static site will be at `https://<user>.github.io/<repo>/`, where both `?v=a` and `?v=b` work.

See the [instructor guide](docs/INSTRUCTOR.md) and [student protocol template](docs/PROTOCOL-TEMPLATE.md).
