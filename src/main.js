// Wire screen transitions, task click logging, and facilitator controls.
import { read, save, startSession } from "./state.js";
import { csv, download, record, summarize, tsv } from "./log.js";
import { optionalTrackers } from "./data/trackers.js";
import { renderBriefing, renderStart } from "./screens/start.js";
import { renderSite } from "./screens/site.js";
import { renderReceipt } from "./screens/receipt.js";
import { readSurvey, renderSurvey } from "./screens/survey.js";
import "./styles/base.css";
import "./styles/site.css";
import "./styles/prompts.css";

const app = document.querySelector("#app");
const params = new URLSearchParams(location.search);
const requestedVariant = params.get("v");
const obnoxious = params.get("obnoxious") === "1";
// Facilitator setup is always shown. ?facilitator optionally focuses the code field.
const focusFacilitator = params.has("facilitator");
let selection = ["a", "b"].includes(requestedVariant) ? requestedVariant : "auto";
let participantId;
let session;
let rows = read("rows", []);

function startScreen(focus = false) {
  participantId = undefined;
  session = null;
  delete document.body.dataset.variant;
  document.body.dataset.view = "facilitator";
  renderStart(app, selection, read("last-id", ""), rows.length);
  if (focus) app.querySelector("#participant-id").focus();
}

function show(screen) {
  session.screen = screen;
  renderSite(app, session);
  const target = screen === "article" ? "article-title" : "prompt-" + screen;
  const display =
    screen === "article"
      ? "article"
      : screen +
        (screen === "notifications" && session.notificationStep === "options"
          ? "_options"
          : "");
  if (!session.shown.has(display)) {
    record(session, "screen_shown", target, { screen: display });
    session.shown.add(display);
  }
  if (screen === "article") {
    const elapsed = record(session, "task_end", target);
    session.row = summarize(session, elapsed);
    rows.push(session.row);
    save("rows", rows);
  }
}

function finishNewsletter(subscribe) {
  session.subscribed = subscribe;
  if (session.nag === "visible") {
    session.nag = "done";
    if (session.resumeScreen === "waiting") openArticle();
    else show(session.resumeScreen);
    return;
  }
  if (!subscribe && session.config.nagDelay) {
    session.nag = "pending";
    setTimeout(() => {
      session.resumeScreen = session.screen;
      session.nag = "visible";
      show("newsletter");
      record(session, "newsletter_nag_shown", "prompt-newsletter");
    }, session.config.nagDelay);
  }
  show("notifications");
}

function openArticle() {
  show(session.config.articleGate ? "article-gate" : "article");
}

function finishNotifications(allow) {
  session.notifications = allow;
  if (session.nag === "pending") show("waiting");
  else openArticle();
}

function taskAction(action) {
  switch (action) {
    case "cookie_accept_all":
      session.accepted = new Set(optionalTrackers.map(({ id }) => id));
      show("newsletter");
      break;
    case "settings_recommended":
      session.accepted = new Set(session.config.preselected);
      show("newsletter");
      break;
    case "cookie_review_reject":
      show("cookie-review");
      break;
    case "cookie_reject_all":
      session.accepted.clear();
      show("newsletter");
      break;
    case "settings_open":
      if (session.shown.has("settings")) session.backtracks++;
      show("settings");
      break;
    case "settings_back":
      show("cookie");
      break;
    case "settings_save":
      show("newsletter");
      break;
    case "newsletter_subscribe":
    case "newsletter_decoy":
    case "newsletter_dismiss":
      finishNewsletter(action !== "newsletter_dismiss");
      break;
    case "notifications_options":
      session.notificationStep = "options";
      show("notifications");
      break;
    case "notifications_review":
      show("notifications-review");
      break;
    case "notifications_allow":
    case "notifications_decline":
      finishNotifications(action === "notifications_allow");
      break;
    case "article_bundle":
      session.accepted = new Set(optionalTrackers.map(({ id }) => id));
      session.subscribed = true;
      session.notifications = true;
      show("article");
      break;
    case "article_current":
      show("article");
      break;
  }
}

function finishSurvey(responses) {
  Object.assign(session.row, responses);
  save("rows", rows);
  session.screen = "receipt";
  document.body.dataset.view = "facilitator";
  renderReceipt(app, session);
}

app.addEventListener("submit", (event) => {
  const form = event.target;
  event.preventDefault();
  switch (form.id) {
    case "setup-form": {
      const data = new FormData(form);
      participantId = data.get("participant");
      selection = data.get("variant");
      document.body.dataset.view = "participant";
      renderBriefing(app);
      break;
    }
    case "briefing-form":
      session = startSession(participantId, selection, obnoxious);
      document.body.dataset.variant = session.variant;
      document.body.dataset.view = "newspaper";
      record(session, "task_start", form.id);
      show("cookie");
      break;
    case "survey-form":
      finishSurvey(readSurvey(form));
      break;
  }
});

function taskClick(event, action, control) {
  const target = event.target;
  const label = target.closest("label");
  // A label forwards activation to its checkbox, which supplies the one logged click.
  if (label?.control && !label.control.disabled && target !== label.control) return;
  session.clicks++;
  if (target.dataset.tracker && !target.disabled) {
    const tracker = target.dataset.tracker;
    if (session.toggled.has(tracker)) session.backtracks++;
    session.toggled.add(tracker);
    if (target.checked) session.accepted.add(tracker);
    else session.accepted.delete(tracker);
    record(session, "tracker_toggle", target.id, { tracker, on: target.checked });
    return;
  }
  const id = control?.id || target.closest("[id]")?.id || target.tagName.toLowerCase();
  const detail = control?.tagName === "SUMMARY" ? { open: !control.parentElement.open } : {};
  record(session, action || "click", id, detail);
  taskAction(action);
}

async function copyRow() {
  const status = app.querySelector("#copy-status");
  const text = tsv(session.row);
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = "Row copied.";
  } catch {
    const field = document.createElement("textarea");
    field.value = text;
    field.readOnly = true;
    field.setAttribute("aria-label", "Tab-separated study row");
    status.replaceChildren("Select and copy the study row.", field);
    field.focus();
    field.select();
  }
}

document.addEventListener("click", (event) => {
  const control = event.target.closest("[data-action]");
  const action = control?.dataset.action;
  if (session && !session.row) {
    taskClick(event, action, control);
    return;
  }
  if (event.target.id === "download-all")
    download("consent-gauntlet-all.csv", csv(rows), "text/csv");
  if (
    event.target.id === "clear-data" &&
    confirm("Clear all saved study rows, the last code, and the variant counter?")
  ) {
    rows = [];
    save("rows", rows);
    save("last-id", "");
    save("count", 0);
    startScreen();
    app.querySelector("#clear-data").focus();
  }
  switch (action) {
    case "survey_open":
      session.screen = "survey";
      document.body.dataset.view = "participant";
      renderSurvey(app);
      break;
    case "survey_skip":
      finishSurvey({ survey_status: "skipped" });
      break;
    case "download_csv":
      download("consent-gauntlet-row.csv", csv([session.row]), "text/csv");
      break;
    case "copy_row":
      void copyRow();
      break;
    case "download_json":
      download(
        "consent-gauntlet-events.json",
        JSON.stringify({ summary: session.row, events: session.events }, null, 2),
        "application/json",
      );
      break;
    case "next_participant":
      startScreen(true);
      break;
  }
});

// Explicit choices control progression, including when Escape is pressed.
app.addEventListener("cancel", (event) => event.preventDefault(), true);
startScreen(focusFacilitator);
