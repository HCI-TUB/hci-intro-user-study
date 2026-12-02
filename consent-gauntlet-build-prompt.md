# Build prompt: "The Consent Gauntlet" — web app for the user-testing tutorial

You are building a small teaching web app for an introductory HCI / user-centred design course. Read this whole document before starting. Part A is the concept (what the app is and why it is designed this way). Part B is the technical specification. Part C defines what "done" means. When something here conflicts with current Vite, GitHub Actions or browser behaviour, check the current docs, pick the simplest working solution, and note the deviation in `docs/INSTRUCTOR.md`.

---

## Part A — Concept

### A.1 Course context

- Students are early-stage HCI students working in groups. In earlier sessions they built XR prototypes of agentic assistants. The next deliverable: design a small user study for their prototype (**about 2 quantitative and 2 qualitative variables**), run it with another student group and **analyse** the results (descriptive only, no significance testing).
- This app is used in **one 90-minute in-person tutorial** (about 80 min of content plus buffer) to practise the *whole study loop in miniature* on something quick: groups write a minimal protocol for **this app**, run it on students from a partner group, and analyse the data. Running a real XR study would take too long.
- Timing for the app: groups pair up and run **two rounds of ~10 minutes**, with about 2 participants per facilitating group. So **one participant's task must take about 2 minutes or less**, and the app must work on a laptop browser (a phone should also work, but it is secondary).
- Different groups will define **different variables and protocols** for the same app. The app must therefore (a) produce good data for several plausible variables, and (b) leave plenty to *observe* for qualitative notes. It must not force one study design.
- Students are early-stage and the instructor is introducing only the bare minimum of study design in this session, so the app should make the data easy to collect and the debrief fun.
- The tone should be light and a little silly. The app doesn't need to take itself too seriously, but it must still be legible and fair to use.

### A.2 The idea

A **fictional** news site, *The Daily Crumb* (invent the brand; it must not imitate any real publication or company), greets the participant with a series of consent and tracking prompts before they can read an article. The participant's task is:

> "You'd like to read the article **'Local Cat Elected Mayor, Denies Everything'**, but you don't want to be tracked. Decline everything that is optional, then read the article."

The app has **two variants** of the very same flow, selected by a neutral URL parameter (`?v=a` or `?v=b`) or on the facilitator start screen. The variant must **not be revealed to the participant** (use neutral labels A/B, never "fair" or "sneaky" in the participant-facing UI).

| | **Variant A ("fair")** | **Variant B ("sneaky")** |
|---|---|---|
| Cookie banner | Equal-weight **Accept all** and **Reject all** buttons, plain language | Big bright "Accept all", small grey text link "Manage options" |
| Wording | Clear, short | Confirmshaming (e.g. "No thanks, I enjoy paying more for things"), double negatives in toggle labels |
| Settings | Everything off by default | Several toggles **pre-ticked**, "Reject all" only on a second layer, hidden under a collapsed section |
| Newsletter popup | Easy close (×) and "No thanks" | Close button tiny and low-contrast, decoy "Close" that actually subscribes the user |
| Notifications prompt | One "Not now" | "Allow" is big, the decline path takes two steps |
| Nagging | None | The newsletter popup reappears **once** after the user has dismissed it (a fixed, mild, non-flashing delay of about 4 s) |

Design rules for the dark patterns:
- They must be **mild and realistic**, taken from the common catalogue (asymmetry, confirmshaming, pre-selected options, hidden decline, decoy buttons, nagging). No flashing or seizure-risk effects, no fake countdown anxiety, no scary language.
- **Both variants must be completable with every optional tracker declined.** Variant B just costs more effort and makes mistakes easier. This is essential for the study to be fair and analysable.
- Expected effect, to be documented for the instructor: B takes longer, needs more clicks, causes more accidental acceptance, and produces visible frustration, which gives rich qualitative observations.

### A.3 Screens and flow

A single-page app with a tiny screen state machine (no router).

1. **Facilitator start screen** (`#/` or default): participant ID input (placeholder "P01", with an explicit note: *use a code, not a name*), variant selector (A / B / "alternate automatically": alternate by participant count stored locally), a **task card** (the script text above, shown in a box the facilitator can read aloud), and a **Start** button. The facilitator sees this; they turn the laptop towards the participant, then press Start. Pressing Start begins the timer and hides all facilitator controls.
2. **The Daily Crumb** (the task): a faux news homepage with the article teaser blurred behind the prompts. The prompts appear in this order:
   1. Cookie banner (bottom or centre)
   2. Settings panel ("Manage options" in A is just a second equal-weight button): a list of **~8 fictional trackers/partners** with silly names (e.g. *Snackmetrics, CrumbTrail Ads, PawPrint Analytics, WhiskerWorks Partners, MeowMeasure, Bread&Butter Targeting, Pigeon Pixel, Yeasty Insights*), each with one line of plain-language description, and a toggle. Some are marked "essential" and cannot be toggled (so the participant must tell optional from essential; this is a nice observation point).
   3. Newsletter popup (after the cookie flow is finished)
   4. Notification permission prompt (in-page fake, never a real browser permission request)
   5. The article page, which is the **task end**: reaching it stops the timer. The article is short, funny and about a cat mayor.
3. **End screen** ("Debrief receipt"): shown to the facilitator-and-participant after the task. It lists the **trackers accepted** (a funny receipt), the time and the click count, plus an optional **1–7 single-ease question** ("Overall, how easy was this task?") and a **Download CSV** / **Copy row** button, a **Download event log (JSON)** button and a **Next participant** button, which returns to the facilitator start screen.
   - The 1–7 rating is there so groups can *choose* to use a self-reported variable. It is optional. Say so in `docs/INSTRUCTOR.md`.

### A.4 What gets measured (automatically)

The app records a timestamped **event log** per session and derives a **summary row**:

| Column | Definition |
|---|---|
| `participant_id` | as typed |
| `variant` | `a` or `b` |
| `time_to_article_s` | from Start until the article page is shown (1 decimal) |
| `clicks_total` | all clicks on the page during the task |
| `trackers_accepted` | number of optional trackers on at the moment the participant reaches the article |
| `trackers_total_optional` | number of optional trackers (constant) |
| `newsletter_subscribed` | true/false (accidental subscription through the decoy button counts) |
| `notifications_allowed` | true/false |
| `backtracks` | times a participant reopened a panel they had already closed, or toggled a tracker back after toggling it |
| `seq_1_7` | single-ease rating, empty if skipped |
| `started_at` | ISO timestamp |

Students will also **observe** things the app can't measure (hesitation, confusion, think-aloud comments, facial reactions). That is the qualitative data. The app should not try to capture it, but `docs/PROTOCOL-TEMPLATE.md` must explain how to note it.

---

## Part B — Technical specification

### B.1 Stack

- **Vite** (latest stable). **Plain JavaScript ES modules and plain CSS. No framework, no TypeScript, no CSS framework.** Beginners should be able to read the source, and the instructor may want to tweak it. Set `engines.node` to what that Vite version requires.
- **No runtime dependencies at all** if possible, and **no external requests** at runtime: bundle fonts locally (or use the system font stack), no CDN, no analytics, no real cookies, and no real notification permission requests. The irony of tracking users in a demo about tracking would be too much.
- State lives in memory. Use `localStorage` only for the alternating-variant counter and a "last participant ID" convenience. Wrap storage access in try/catch.
- Set `base: './'` in `vite.config.js` so the build works under the GitHub Pages sub-path (`https://<user>.github.io/<repo>/`) and on any static host.

### B.2 Repository structure (adjust if there's a good reason)

```
consent-gauntlet/
├── index.html
├── src/
│   ├── main.js            # boots the app, reads ?v= and ?facilitator params
│   ├── state.js           # tiny state machine: screens + task state
│   ├── log.js             # event log + summary row + CSV/JSON export
│   ├── variants.js        # all A/B differences in ONE place (copy, order, defaults, styling flags)
│   ├── screens/
│   │   ├── start.js
│   │   ├── site.js        # homepage + prompts + article
│   │   └── receipt.js
│   ├── data/trackers.js   # the fictional trackers (name, description, essential?, default per variant)
│   └── styles/            # base.css, site.css, prompts.css (variant differences via a data attribute on <body>)
├── public/
├── tests/                 # Playwright
├── docs/
│   ├── INSTRUCTOR.md
│   └── PROTOCOL-TEMPLATE.md
├── .github/workflows/pages.yml
├── README.md
├── vite.config.js
└── package.json
```

### B.3 Code style for a teaching repo

- **All A/B differences live in `variants.js` and in CSS rules keyed on `body[data-variant="a|b"]`**, so the instructor can read exactly what differs and adjust it.
- Small files with a short header comment (what it does, how it's used). No clever abstractions. Name events consistently (`cookie_accept_all`, `tracker_toggle`, `popup_close`, …).
- Format with Prettier (`.prettierrc`). No linter setup needed.

### B.4 Logging details

- Every click is logged with: `t_ms` since Start, event name, target id, and detail (e.g. `{tracker: "snackmetrics", on: true}`). Log the first screen render of each prompt as well, so analysis can compute per-prompt time.
- The timer starts on **Start** and stops when the **article is displayed**. Use `performance.now()`.
- **Facilitator-start and end screens are not part of the measured time.**
- Export: CSV with exactly the columns in A.4, one row per participant. "Copy row" copies a tab-separated row that pastes cleanly into a spreadsheet. The event log is a JSON download. Keep a **session list** (in memory plus localStorage) so one CSV can contain all participants run on this machine, with a **Download all rows** button and a **Clear data** button (with confirmation).
- Data never leaves the browser. Say this in the README and show a one-line note on the start screen.

### B.5 Accessibility and usability

- Real semantic elements (`button`, `label` + `input type=checkbox`), keyboard-operable, visible focus, sufficient contrast even in the "sneaky" variant, where only *size and position* are used for asymmetry. The low-contrast close button in B should be low-contrast but **still meet 3:1** against its background. Respect `prefers-reduced-motion`.
- Responsive down to phone width.
- English UI.

### B.6 GitHub Pages deployment

Create `.github/workflows/pages.yml`:

- Triggers: `push` to `main` and `workflow_dispatch`.
- Permissions: `contents: read`, `pages: write`, `id-token: write`. A `concurrency` group so deploys don't overlap.
- Jobs: **build** (checkout → setup-node with the version from `engines`/`.nvmrc` and npm cache → `npm ci` → `npm run build` → `actions/configure-pages` → `actions/upload-pages-artifact` with `path: dist`) and **deploy** (`actions/deploy-pages`, environment `github-pages`, output the page URL).
- **Check the current major versions of every action** before pinning them, and use them.
- README section "Deploy": the one-time step is *Settings → Pages → Source: GitHub Actions*; the URL will be `https://<user>.github.io/<repo>/`. Explain that the app is fully static and `?v=a` / `?v=b` work on the deployed URL.
- Also add `npm run preview` instructions for testing the production build locally under a sub-path if feasible (document the limitation if not).

### B.7 Documentation to produce

- **README.md** (short): what it is, `npm install`, `npm run dev`, `npm run build`, URL parameters (`?v=a|b`), data privacy note, deploy steps.
- **docs/INSTRUCTOR.md:** a ≈ 5-bullet run-of-show for the 90-minute session as used with this app; the A/B differences in a table; expected effects (A faster, fewer clicks, ~0 accidental accepts; B slower, more clicks and accidents); where to change difficulty (e.g. the number of trackers, the nag delay); a list of **variables students could choose** (quant: time, clicks, trackers accepted, backtracks, SEQ; qual: hesitation points, think-aloud themes, emotional reactions, strategies); common problems (timer started too early, participants who saw the other variant, laptop sleeping, popup blockers irrelevant because nothing is a real popup); and any deviations from this spec.
- **docs/PROTOCOL-TEMPLATE.md** (student-facing, one page): research question, expectation, participants (how many, who), task script, roles (facilitator / timer-and-logger / note-taker), a **fill-in table for the 2 quant + 2 qual variables** (what, how measured, when), a **short consent sentence** they can read aloud (voluntary, can stop any time, we note observations but no names, data is anonymised by code), an **observation sheet** layout for qualitative notes (time, what happened, quote), and a **data table** layout for results. Keep it to what a beginner needs.

---

## Part C — Definition of done / verification

Do not report completion until all of these pass:

1. `npm install && npm run dev` works on a clean clone. `npm run build && npm run preview` works, with `base: './'`.
2. **Playwright smoke tests** (`npm test`, headless Chromium):
   - no console errors and **no network requests to external hosts**
   - the facilitator screen starts a session for both variants, the timer starts on Start, and the participant ID is stored
   - **Variant A:** a scripted path that declines everything reaches the article with `trackers_accepted = 0`
   - **Variant B:** a scripted path exists that also declines everything and reaches the article with `trackers_accepted = 0` and `clicks_total` **greater than** variant A's
   - the "naive" path in B (clicking the big buttons) ends with `trackers_accepted > 0` and/or an accidental newsletter subscription
   - the receipt screen shows the correct numbers, and the CSV has exactly the columns in A.4 and parses (check with a CSV parser in the test)
   - one participant's scripted run takes **under 2 minutes** of real, human-like time (check the *design*, not the test's speed: count the steps and note the estimate in `INSTRUCTOR.md`)
   - save a screenshot of each screen in both variants to `test-results/` and **look at them yourself**: check that the layout reads well, the text is legible, the dark patterns are subtle-but-visible, and nothing is clipped.
3. `npm run build` output works when served from a **sub-path** (e.g. `/consent-gauntlet/`). Test it with a static server, and check that no asset 404s.
4. The workflow file is valid (run `actionlint` if available or otherwise validate the YAML) and uses current action versions. You can't verify the real deploy from here, so say so.
5. Every file has a header comment, and A/B differences are only in `variants.js` and `body[data-variant]` CSS.
6. A git history with small, meaningful commits.

Finally, summarise what you built, any deviations from this spec, anything you couldn't verify (e.g. the real GitHub Pages deploy, phone layouts on real devices), and what I should test manually before the tutorial (a full run with a colleague who hasn't seen it, on the machine I'll use in class).

## Out of scope

No backend, no accounts, no real cookies or trackers, no analytics, no real browser permission prompts, no i18n, no statistics beyond what the CSV contains, and no more than the two variants.
