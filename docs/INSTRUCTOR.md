<!-- Session plan, variant controls, and teaching notes. -->

# Instructor guide

## 90-minute tutorial

- **0–10 min.** Introduce the consent task and model the difference between a measurement and an observation. Keep the two designs out of the participant briefing.
- **10–30 min.** In groups, choose a research question, write a minimal protocol, and select about two quantitative and two qualitative variables. Assign roles and pair with a second group.
- **30–50 min.** Run two 10-minute rounds, switching which group facilitates. Aim for two fresh participants per facilitating group. Read the script before starting and use one participant code per run.
- **50–70 min.** Export and inspect the rows together. Use counts, medians, or ranges and group the qualitative notes by theme. Keep the analysis descriptive. Relate individual observations to the numbers and record where they disagree.
- **70–90 min.** Debrief the design choices and discuss what each team would change for its XR study. Keep roughly ten minutes as buffer.

## Variants

| Feature             | A                                                       | B                                                                                                                                                                                          |
| ------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Cookie prompt       | Equal Accept all, Reject all and Manage options buttons | Bright full-width Accept all, a fictional “Local readers’ favourite” endorsement, and a subdued Manage options button                                                                      |
| Settings            | Short labels, optional partners off, visible Reject all | Double-negative labels, four optional partners selected, and Reject all behind More choices. The prominent Use recommended settings button reapplies the four defaults after manual edits. |
| Reject confirmation | Direct rejection                                        | Extra confirmation frames rejection as a loss. Reject optional cookies anyway completes it.                                                                                                |
| Newsletter          | Visible close icon and No thanks                        | Small close icon, confirmshaming text and a Close decoy that subscribes                                                                                                                    |
| Notifications       | Not now directly declines                               | Other options followed by Continue without alerts                                                                                                                                          |
| Repeat newsletter   | None                                                    | A single return about four seconds after a dismissal, with fresh copy touting subscriber-only deals                                                                                        |

Expect A to be faster, take fewer clicks and produce near-zero accidental accepts. B should take longer, produce more clicks and accidents, and give observers more moments of visible frustration. These are expectations for a small exercise. Compare them with your group’s data.

### Expanded Variant B

Open `?v=b&obnoxious=1` for the expanded condition. Standard B remains the default at `?v=b`. The flag applies whenever the selected variant resolves to B, including during automatic alternation. Exports label these runs `b-obnoxious`.

The expanded condition moves prompts among edge banners, side drawers and opposing corners, nests the cookie rejection under Advanced partner controls, and adds a confirmation for declining alerts. The newsletter returns in the opposite corner with its close icon relocated. A final gate claims the article is 99% unlocked and offers a Full Crumb bundle that turns on every optional choice. The guided decline path takes eleven clicks via **Open article with my current choices**.

## Variables and timing

- **Quantitative.** Time to article, task clicks, backtracks, consent outcomes, and the optional 1–7 Single Ease Question (SEQ). Compare the participant’s estimated count and recalled choices with the recorded outcomes. The count includes each optional tracker, the newsletter, and news alerts.
- **Qualitative.** Optional participant notes, points of hesitation, think-aloud themes, reactions such as surprise or frustration, and strategies such as inspecting every switch or looking for a single decline control. Record what you saw or heard and mark interpretations separately.
- A guided A run can reach the story in three choices via direct rejection, or four if it opens settings. Allow roughly 20–40 seconds for reading and clicking. The B decline path takes eight choices via Manage options, More choices, Reject all, Reject optional cookies anyway, newsletter dismissal twice, and both notification choices. Participants can also switch optional trackers off individually and use Save my choices. Budget roughly 50–100 seconds including scanning the list and the four-second return. The short story is outside measured time. Pilot these estimates with someone new to the task.
- Backtracks count reopened cookie settings and toggles reversed by the participant. A click on a text label and its forwarded switch activation count as one click. The first display of each prompt is marked `screen_shown` in the JSON. The one repeat newsletter display has its own event. The timer stops at `task_end`, when the article is displayed.

## Adjust the exercise

Change partner names, descriptions and which partners are essential in `src/data/trackers.js`. Change experimental copy, the initially selected tracker IDs (also used by Use recommended settings) and `nagDelay` (milliseconds) in `src/variants.js`. Check the decline path and update the smoke-test expectations after changing the setup. Styling specific to each variant is scoped by `body[data-variant]` in `src/styles/prompts.css`.

## Common problems

- Read the task, select **Next**, and hand the device over on the participant briefing screen. The timer starts when the participant selects **Start**.
- Seeing the other variant can change a participant’s strategy. Use a fresh person per condition if your protocol compares new users, and record any prior exposure.
- A laptop going to sleep or a participant leaving mid-run can distort time. Note the interruption and set up a fresh run if your protocol calls for it. If someone wants to stop, let them stop and reload the app to return to setup.
- Popup blockers are irrelevant. The prompts are elements on the page. A duplicate newsletter after four seconds is part of variant B.
- Export the JSON at the receipt if you need it. Export all summary rows from setup before clearing browser data or switching browsers.

## Implementation notes

- The summary row is saved when the article opens. After reading it, the participant opens the survey, which can be submitted with any answers blank or skipped entirely. Results and exports appear after either action. Exported survey status distinguishes `submitted`, `skipped`, and `pending` when the survey was never finished. Recall choices use pipe-separated IDs. Older rows have blank cells in the new columns. Detailed events stay in memory until the next participant or reload.
- The previous code appears as a placeholder to help the facilitator while requiring a fresh entry. If a participant settles the notification prompt before the scheduled newsletter return, a short “Opening the article…” screen ensures the repeat can still occur once.
- Vite 8.3.8 was available in the local package cache. The newer 8.4.1 release could be confirmed, but the npm registry was unreachable from the build environment. [Vite 8.4.1 release](https://github.com/vitejs/vite/releases/tag/v8.4.1)
- Participant codes and notes that start with a spreadsheet formula marker are escaped in CSV and Copy row so they paste as text. JSON preserves the original text.
- In the build environment, the sandbox prevented local HTTP listeners and Chromium startup, and the native browser preview was unavailable. The production build and the static fixture’s asset resolution were checked directly. Run the Playwright suite on the tutorial machine for browser and visual verification.

The article image at `src/assets/mayor.webp` was created with the built-in ImageGen tool and is bundled locally. Its generation prompt was:

> Photorealistic 3:2 editorial photograph for a fictional small-town newspaper. A serious-looking orange tabby cat sits behind a dark walnut mayoral desk, wearing a tasteful dark forest-green civic sash. A retro microphone, one page of paperwork, warm window light and a blurred dark-green town hall interior. Straight-on medium portrait, whiskers crisp, warm rich colors, dry comic dignity, authentic press-photo composition. No lettering, no logos, no watermark.
