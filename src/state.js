// Session state and the three browser-local values used by the facilitator.
import { variants } from "./variants.js";

const prefix = "consent-gauntlet:";
const memory = {};

export function read(key, fallback) {
  if (Object.hasOwn(memory, key)) return memory[key];
  try {
    return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  memory[key] = value;
  try {
    localStorage.setItem(prefix + key, JSON.stringify(value));
  } catch {
    // The exercise and exports still work in this tab when storage is disabled.
  }
}

export function startSession(participantId, selection, obnoxious) {
  const startTime = performance.now();
  const startedAt = new Date().toISOString();
  const count = read("count", 0);
  const variantsInOrder = ["a", "b"];
  const selected = selection === "auto" ? variantsInOrder[count % 2] : selection;
  const variant = selected === "b" && obnoxious ? "b-obnoxious" : selected;
  const config = variants[variant];
  save("count", count + 1);
  save("last-id", participantId);
  return {
    participantId,
    variant,
    config,
    startTime,
    startedAt,
    screen: "cookie",
    events: [],
    shown: new Set(),
    clicks: 0,
    backtracks: 0,
    accepted: new Set(config.preselected),
    toggled: new Set(),
    subscribed: false,
    notifications: false,
    notificationStep: "initial",
    nag: "none",
    resumeScreen: null,
  };
}
