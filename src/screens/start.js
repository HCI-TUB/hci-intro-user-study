// Facilitator setup and access to previously completed rows.
import mark from "../assets/crumb.svg";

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
          <p>Set up a participant, read the task aloud, then turn the screen towards them and press Start.</p>
        </div>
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
            <p>You’d like to read the article <strong>“Local Cat Elected Mayor, Denies Everything”</strong>, but you don’t want to be tracked. Decline everything that is optional, then read the article.</p>
          </div>
          <button class="primary start-button" type="submit">Start</button>
        </form>
      </section>
      <section class="data-card" aria-labelledby="data-title">
        <div><h2 id="data-title">Session data</h2><p aria-live="polite">${total} completed ${total === 1 ? "session" : "sessions"}</p></div>
        <div class="button-row">
          <button id="download-all" type="button" ${total ? "" : "disabled"}>Download all rows</button>
          <button id="clear-data" type="button">Clear data</button>
        </div>
      </section>
      <p class="privacy-note">Study data stays in this browser.</p>
    </main>`;
  root.querySelector("#variant").value = selection;
  // The previous code is a convenience hint. Each participant still needs their own code.
  root.querySelector("#participant-id").placeholder = lastId || "P01";
}
