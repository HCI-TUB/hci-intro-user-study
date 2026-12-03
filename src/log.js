// Timestamp task events, derive the study record, and build browser-local exports.
import { optionalTrackers } from "./data/trackers.js";

export const columns = [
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

export function record(session, event, target_id, detail = {}) {
  const entry = {
    t_ms: Math.round(performance.now() - session.startTime),
    event,
    target_id,
    detail,
  };
  session.events.push(entry);
  return entry.t_ms;
}

export function summarize(session, elapsed) {
  return {
    participant_id: session.participantId,
    variant: session.variant,
    time_to_article_s: (elapsed / 1000).toFixed(1),
    clicks_total: session.clicks,
    trackers_accepted: session.accepted.size,
    trackers_total_optional: optionalTrackers.length,
    newsletter_subscribed: session.subscribed,
    notifications_allowed: session.notifications,
    backtracks: session.backtracks,
    seq_1_7: "",
    started_at: session.startedAt,
    survey_status: "pending",
    recall_count: "",
    recall_choices: "",
    participant_notes: "",
  };
}

function spreadsheetText(value) {
  // Participant-entered text should stay text if it starts with a spreadsheet formula marker.
  const text = String(value ?? "");
  return /^[\s]*[=+\-@]/.test(text) ? "'" + text : text;
}

export function csv(rows) {
  const cell = (value) => '"' + spreadsheetText(value).replaceAll('"', '""') + '"';
  return (
    [
      columns.join(","),
      ...rows.map((row) => columns.map((key) => cell(row[key])).join(",")),
    ].join("\r\n") + "\r\n"
  );
}

export function tsv(row) {
  return columns.map((key) => spreadsheetText(row[key]).replace(/[\t\r\n]/g, " ")).join("\t");
}

export function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
