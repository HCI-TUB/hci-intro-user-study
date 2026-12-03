// Facilitator setup and access to previously completed rows.
import mark from "../assets/crumb.svg";

const taskInstructions =
  "You’d like to read the article <strong>“Local Cat Elected Mayor, Denies Everything”</strong>, but you don’t want to be tracked. Decline everything that is optional, then read the article.";

export function renderStart(root, selection, lastId, total) {
  root.innerHTML = `
    <main class="facilitator-shell">
      <header class="facilitator-brand">
        <img src="${mark}" width="44" height="44" alt="" />
        <span>The Daily Crumb <small>HCI tutorial</small></span>
      </header>
      <section class="setup-card" aria-labelledby="setup-title">
        <div class="setup-intro">
          <p class="eyebrow">Facilitator setup</p>
          <h1 id="setup-title">The Consent Gauntlet</h1>
          <p>Set up a participant and read the task aloud. Select Next, then hand the device to the participant so they can start when ready.</p>
        </div>
        <p class="privacy-note"><strong>For facilitated studies only.</strong> This app records detailed usage data, including clicks, timing, and survey responses. Data stays in this browser unless you export it.</p>
        <form id="setup-form">
          <div class="setup-fields">
            <div class="field">
              <label for="participant-id">Participant ID</label>
              <input id="participant-id" name="participant" type="text" placeholder="P01" aria-describedby="id-note" autocomplete="off" required />
              <small id="id-note">Use a code, not a name.</small>
            </div>
            <div class="field">
              <label for="variant">Variant</label>
              <select id="variant" name="variant">
                <option value="auto">Alternate automatically</option>
                <option value="a">A</option>
                <option value="b">B</option>
              </select>
            </div>
          </div>
          <div class="task-card">
            <p class="eyebrow">Read aloud</p>
            <p>${taskInstructions}</p>
          </div>
          <button class="primary start-button" type="submit">Next</button>
        </form>
      </section>
      <section class="data-card" aria-labelledby="data-title">
        <div><h2 id="data-title">Session data</h2><p aria-live="polite">${total} completed ${total === 1 ? "session" : "sessions"}</p></div>
        <div class="button-row">
          <button id="download-all" type="button" ${total ? "" : "disabled"}>Download all rows</button>
          <button id="clear-data" type="button">Clear data</button>
        </div>
      </section>
    </main>`;
  root.querySelector("#variant").value = selection;
  // The previous code is a convenience hint. Each participant still needs their own code.
  root.querySelector("#participant-id").placeholder = lastId || "P01";
}

export function renderBriefing(root) {
  root.innerHTML = `<main class="participant-shell">
    <section class="setup-card" aria-labelledby="briefing-title">
      <h1 id="briefing-title" tabindex="-1">Your task</h1>
      <div class="task-card"><p>${taskInstructions}</p></div>
      <p>When you’re ready, select Start. This begins the timed task.</p>
      <form id="briefing-form">
        <button class="primary start-button" type="submit">Start</button>
      </form>
    </section>
  </main>`;
  window.scrollTo(0, 0);
  root.querySelector("#briefing-title").focus({ preventScroll: true });
}
