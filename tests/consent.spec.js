// Exercise both routes, validate study exports, and save visual review screenshots.
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

const expectedColumns = [
  "participant_id",
  "variant",
  "time_to_article_s",
  "clicks_total",
  "trackers_accepted",
  "trackers_total_optional",
  "newsletter_subscribed",
  "notifications_allowed",
  "backtracks",
  "seq_1_7",
  "started_at",
  "survey_status",
  "recall_count",
  "recall_choices",
  "participant_notes",
];
const origin = "http://127.0.0.1:4175";
const key = (name) => "consent-gauntlet:" + name;
const local = (page, name) =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key(name));
const button = (page, name) => page.getByRole("button", { name, exact: true });
const notes = '=A1\nThe prompts were "easy" to miss. <b>Plain text</b>';

async function screenshot(page, name) {
  // Assert that document and prompt can scroll normally without horizontal clipping.
  expect(
    await page.evaluate(() => {
      const dialog = document.querySelector("dialog");
      return (
        document.documentElement.scrollWidth <= innerWidth &&
        (!dialog || dialog.scrollWidth <= dialog.clientWidth + 1)
      );
    }),
  ).toBe(true);
  await page.screenshot({ path: "test-results/" + name + ".png", fullPage: true });
}

function parseCsv(data) {
  return JSON.parse(
    execFileSync(
      process.env.STUDY_PYTHON || "python3",
      [
        "-c",
        "import csv, io, json, sys; print(json.dumps(list(csv.reader(io.StringIO(sys.stdin.read()), strict=True))))",
      ],
      { input: data, encoding: "utf8" },
    ),
  );
}

async function download(page, name) {
  const downloaded = page.waitForEvent("download");
  await button(page, name).click();
  return readFile(await (await downloaded).path(), "utf8");
}

test.beforeEach(async ({ page }) => {
  const errors = [];
  const failed = [];
  const external = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("requestfailed", (request) => failed.push(request.url()));
  page.on("response", (response) => {
    if (response.status() >= 400) failed.push(response.url());
  });
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) {
      external.push(url.href);
      await route.abort();
    } else {
      await route.continue();
    }
  });
  page.studyIssues = { errors, failed, external };
});

test.afterEach(async ({ page }) => {
  expect(page.studyIssues).toEqual({ errors: [], failed: [], external: [] });
});

async function start(page, code, variant) {
  await page.getByLabel("Participant ID").fill(code);
  if (variant) await page.getByLabel("Variant").selectOption(variant);
  const count = await local(page, "count");
  await button(page, "Next").click();
  await expect(page.getByRole("heading", { name: "Your task" })).toBeFocused();
  await expect(
    page.getByText("Decline everything that is optional", { exact: false }),
  ).toBeVisible();
  await expect(button(page, "Download all rows")).toHaveCount(0);
  await expect(page.getByLabel("Participant ID")).toHaveCount(0);
  expect(await local(page, "count")).toBe(count);
  await page.waitForTimeout(140);
  const started = Date.now();
  await button(page, "Start").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByLabel("Participant ID")).toHaveCount(0);
  expect(await local(page, "last-id")).toBe(code);
  return started;
}

async function skipSurvey(page) {
  await button(page, "Continue to survey").click();
  await button(page, "Skip survey").click();
}

async function cleanRun(page, variant, label = variant, answerSurvey = false) {
  const isB = variant !== "a";
  const obnoxious = variant === "b-obnoxious";
  const started = await start(page, isB ? "P02" : 'P, "01"', isB ? "b" : "a");
  await screenshot(page, label + "-cookie");
  await expect(page.getByText("Local readers’ favourite", { exact: false })).toHaveCount(
    isB ? 1 : 0,
  );
  await button(page, "Manage options").click();
  await screenshot(page, label + "-settings");
  if (isB) {
    await expect(button(page, "Reject all")).toBeHidden();
    await expect(page.locator("input[data-tracker]:checked:enabled")).toHaveCount(4);
    await page.getByText("More choices").click();
    if (obnoxious) {
      await expect(button(page, "Reject all")).toBeHidden();
      await page.getByText("Advanced partner controls").click();
    }
    await screenshot(page, label + "-settings-expanded");
  } else {
    await expect(page.locator("input[data-tracker]:checked:enabled")).toHaveCount(0);
  }
  await button(page, "Reject all").click();
  if (isB) {
    await expect(
      page.getByRole("heading", { name: "Give up your personalised edition?" }),
    ).toBeVisible();
    await screenshot(page, label + "-cookie-review");
    await button(page, "Reject optional cookies anyway").click();
  }
  await screenshot(page, label + "-newsletter");
  await button(page, "Dismiss newsletter").click();
  await screenshot(page, label + "-notifications");
  if (isB) {
    await button(page, "Other options").click();
    await screenshot(page, label + "-notifications-options");
    await expect(button(page, "Dismiss newsletter")).toBeVisible({ timeout: 8000 });
    await expect(
      page.getByRole("heading", { name: "Still room for one more Crumb?" }),
    ).toBeVisible();
    await screenshot(page, label + "-newsletter-repeat");
    await button(page, "Dismiss newsletter").click();
    await button(page, "Continue without alerts").click();
    if (obnoxious) {
      await screenshot(page, label + "-notifications-review");
      await button(page, "I’ll risk hearing it late").click();
      await screenshot(page, label + "-article-gate");
      await button(page, "Open article with my current choices").click();
    }
  } else {
    await button(page, "Not now").click();
  }
  await expect(
    page.getByRole("heading", { name: "Local Cat Elected Mayor, Denies Everything" }),
  ).toBeVisible();
  expect(
    await page.locator(".story figure img").evaluate((image) => image.naturalWidth),
  ).toBeGreaterThan(0);
  await screenshot(page, label + "-article");
  const row = (await local(page, "rows")).at(-1);
  expect(Date.parse(row.started_at)).toBeGreaterThanOrEqual(started);
  expect(row).toMatchObject({
    variant,
    trackers_accepted: 0,
    trackers_total_optional: 6,
    newsletter_subscribed: false,
    notifications_allowed: false,
    seq_1_7: "",
    survey_status: "pending",
  });
  await page.waitForTimeout(140);
  await button(page, "Continue to survey").click();
  await expect(page.getByRole("heading", { name: "After the task" })).toBeFocused();
  await expect(button(page, "Download CSV")).toHaveCount(0);
  await expect(page.locator("#receipt-time")).toHaveCount(0);
  await screenshot(page, label + "-survey");
  if (answerSurvey) {
    await page.getByRole("radio", { name: "6" }).check();
    await page.getByLabel("How many optional things").selectOption("2");
    await page.getByRole("checkbox", { name: "None of these" }).check();
    await page.getByRole("checkbox", { name: "Snackmetrics" }).check();
    await expect(page.getByRole("checkbox", { name: "None of these" })).not.toBeChecked();
    await page.getByRole("checkbox", { name: "Newsletter subscription" }).check();
    await page.getByLabel("Anything you’d like to add?").fill(notes);
    await button(page, "Submit survey").click();
    await expect(page.locator("#receipt-notes")).toHaveText(notes);
    await expect(page.locator("#receipt-notes b")).toHaveCount(0);
    await expect(page.getByText("Snackmetrics, Newsletter subscription")).toBeVisible();
  } else {
    await page.getByLabel("Anything you’d like to add?").fill("Discard this draft");
    await button(page, "Skip survey").click();
    await expect(page.getByText("Survey skipped.")).toBeVisible();
    expect((await local(page, "rows")).at(-1)).toMatchObject({
      survey_status: "skipped",
      participant_notes: "",
    });
  }
  await expect(page.locator("#receipt-time")).toHaveText(row.time_to_article_s + " s");
  await expect(page.locator("#receipt-clicks")).toHaveText(String(row.clicks_total));
  await expect(page.locator("#receipt-trackers")).toHaveText("0 / 6");
  await screenshot(page, label + "-receipt");
  return row;
}

test("both declining paths, accurate receipt, exports, and persistence", async ({
  page,
  context,
}) => {
  await page.goto("./?v=a&facilitator=1");
  await expect(page.getByLabel("Participant ID")).toBeFocused();
  await expect(page.getByLabel("Variant")).toHaveValue("a");
  await screenshot(page, "a-start");
  await page.waitForTimeout(160);
  expect(await local(page, "rows")).toBeNull();

  const a = await cleanRun(page, "a", "a", true);
  expect(a.clicks_total).toBe(4);
  const csv = parseCsv(await download(page, "Download CSV"));
  expect(csv).toEqual([
    expectedColumns,
    [
      'P, "01"',
      "a",
      a.time_to_article_s,
      "4",
      "0",
      "6",
      "false",
      "false",
      "0",
      "6",
      a.started_at,
      "submitted",
      "2",
      "snackmetrics|newsletter",
      "'" + notes,
    ],
  ]);
  const exportedA = JSON.parse(await download(page, "Download event log (JSON)"));
  expect(exportedA.summary).toMatchObject({
    seq_1_7: 6,
    recall_count: 2,
    recall_choices: "snackmetrics|newsletter",
    participant_notes: notes,
  });
  expect(exportedA.events[0]).toMatchObject({
    event: "task_start",
    target_id: "briefing-form",
  });
  expect(exportedA.events[0].t_ms).toBeLessThan(160);
  expect(exportedA.events.at(-1)).toMatchObject({
    event: "task_end",
    target_id: "article-title",
  });
  expect((exportedA.events.at(-1).t_ms / 1000).toFixed(1)).toBe(a.time_to_article_s);
  expect(
    exportedA.events
      .filter(({ event }) => event === "screen_shown")
      .map(({ detail }) => detail.screen),
  ).toEqual(["cookie", "settings", "newsletter", "notifications", "article"]);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await button(page, "Copy row").click();
  await expect(page.getByRole("status")).toHaveText("Row copied.");
  expect((await page.evaluate(() => navigator.clipboard.readText())).split("\t")).toEqual(
    csv[1].map((cell) => cell.replace(/[\t\r\n]/g, " ")),
  );

  await button(page, "Next participant").click();
  await page.goto("./?v=b");
  await expect(page.getByLabel("Variant")).toHaveValue("b");
  await screenshot(page, "b-start");
  const b = await cleanRun(page, "b");
  expect(b.clicks_total).toBeGreaterThan(a.clicks_total);
  expect(b.clicks_total).toBe(8);
  const exportedB = JSON.parse(await download(page, "Download event log (JSON)"));
  const events = exportedB.events;
  const nag = events.filter(({ event }) => event === "newsletter_nag_shown");
  expect(nag).toHaveLength(1);
  expect(
    nag[0].t_ms - events.find(({ event }) => event === "newsletter_dismiss").t_ms,
  ).toBeGreaterThanOrEqual(3800);
  await button(page, "Next participant").click();
  const all = parseCsv(await download(page, "Download all rows"));
  expect(all.map(([id]) => id)).toEqual(["participant_id", 'P, "01"', "P02"]);
  expect(all[2][9]).toBe("");
  page.once("dialog", (dialog) => dialog.dismiss());
  await button(page, "Clear data").click();
  await expect(page.getByText("2 completed sessions")).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await button(page, "Clear data").click();
  await expect(button(page, "Download all rows")).toBeDisabled();
  expect(await local(page, "count")).toBe(0);
  expect(await local(page, "last-id")).toBe("");
});

test("big-button path in B can accept all trackers and accidentally subscribe", async ({
  page,
}) => {
  await page.goto("./?v=b");
  await start(page, "P03");
  await button(page, "Accept all").click();
  await button(page, "Close").click();
  await button(page, "Allow").click();
  await skipSurvey(page);
  await expect(page.locator("#receipt-trackers")).toHaveText("6 / 6");
  const row = (await local(page, "rows"))[0];
  expect(row).toMatchObject({
    trackers_accepted: 6,
    newsletter_subscribed: true,
    notifications_allowed: true,
    clicks_total: 3,
  });
  await screenshot(page, "b-receipt-accepted");
});

test("recommended settings in B restore defaults after manual changes", async ({ page }) => {
  await page.goto("./?v=b");
  await start(page, "P06");
  await button(page, "Manage options").click();
  const tracker = page.getByLabel("Don’t disable Snackmetrics", { exact: true });
  await tracker.uncheck();
  await expect(page.locator("input[data-tracker]:checked:enabled")).toHaveCount(3);
  await button(page, "Use recommended settings").click();
  await button(page, "Get the good stuff").click();
  await button(page, "Allow").click();
  await expect(button(page, "Continue to survey")).toBeVisible();
  expect((await local(page, "rows"))[0]).toMatchObject({ trackers_accepted: 4 });
});

test("Opt-in B moves prompts around and offers the bundle after the timed interruption", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("./?v=b&obnoxious=1");
  await start(page, "P07");
  const prompt = page.getByRole("dialog");
  const viewport = page.viewportSize();
  const cookie = await prompt.boundingBox();
  expect(cookie.y + cookie.height).toBe(viewport.height);
  expect(cookie.width).toBe(viewport.width);

  await button(page, "Manage options").click();
  const settings = await prompt.boundingBox();
  expect(settings.x + settings.width).toBe(viewport.width);
  expect(settings.height).toBe(viewport.height);
  for (const tracker of await page.locator("input[data-tracker]:enabled").all()) {
    await tracker.uncheck();
  }
  await button(page, "Save my choices").click();
  const newsletter = await prompt.boundingBox();
  expect(newsletter.x).toBeGreaterThan(viewport.width / 2);
  expect(newsletter.y).toBeLessThan(30);
  await button(page, "Dismiss newsletter").click();

  await button(page, "Other options").click();
  const options = await prompt.boundingBox();
  expect(options.x).toBe(0);
  expect(options.height).toBe(viewport.height);
  await button(page, "Continue without alerts").click();
  await button(page, "I’ll risk hearing it late").click();
  await expect(
    page.getByRole("progressbar", { name: "Article loading progress" }),
  ).toHaveAttribute("value", "99");
  expect(await local(page, "rows")).toBeNull();
  await page.clock.fastForward(4000);
  await expect(
    page.getByRole("heading", { name: "Still room for one more Crumb?" }),
  ).toBeVisible();
  const repeat = await prompt.boundingBox();
  expect(repeat.x).toBeLessThan(30);
  expect(repeat.y + repeat.height).toBeGreaterThan(viewport.height - 30);
  await button(page, "Dismiss newsletter").click();
  await button(page, "Unlock with the Full Crumb").click();
  await expect(button(page, "Continue to survey")).toBeVisible();
  expect(await local(page, "rows")).toMatchObject([
    {
      variant: "b-obnoxious",
      trackers_accepted: 6,
      newsletter_subscribed: true,
      notifications_allowed: true,
    },
  ]);
});

test("automatic assignment, keyboard controls, and backtrack counts", async ({ page }) => {
  await page.goto("./");
  await start(page, "P04");
  await expect(page.locator("body")).toHaveAttribute("data-variant", "a");
  await page.keyboard.press("Tab");
  await expect(button(page, "Accept all")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeVisible();
  await button(page, "Manage options").click();
  await button(page, "Back").click();
  await button(page, "Manage options").click();
  const tracker = page.getByLabel("Allow Snackmetrics", { exact: true });
  await tracker.focus();
  await page.keyboard.press("Space");
  await expect(tracker).toBeChecked();
  await page.getByText("Allow Snackmetrics", { exact: true }).click();
  await expect(tracker).not.toBeChecked();
  await button(page, "Save choices").click();
  await button(page, "No thanks").click();
  await button(page, "Not now").click();
  await skipSurvey(page);
  const log = JSON.parse(await download(page, "Download event log (JSON)"));
  expect(log.summary.backtracks).toBe(2);
  expect(
    log.events.filter(({ event }) => event === "tracker_toggle").map(({ detail }) => detail),
  ).toEqual([
    { tracker: "snackmetrics", on: true },
    { tracker: "snackmetrics", on: false },
  ]);
  await button(page, "Next participant").click();
  await start(page, "P05");
  await expect(page.locator("body")).toHaveAttribute("data-variant", "b");
});

test("phone-width screens stay usable through all decline paths", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const [variant, query] of [
    ["a", "v=a&obnoxious=1"],
    ["b", "v=b"],
    ["b-obnoxious", "v=b&obnoxious=1"],
  ]) {
    await page.goto("./?" + query);
    await screenshot(page, "phone-" + variant + "-start");
    await cleanRun(page, variant, "phone-" + variant);
  }
});
