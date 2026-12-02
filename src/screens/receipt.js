// Debrief receipt and optional single-ease question.
import { optionalTrackers } from "../data/trackers.js";
import mark from "../assets/crumb.svg";

export function renderReceipt(root, session) {
  const row = session.row;
  const accepted = optionalTrackers.filter((tracker) => session.accepted.has(tracker.id));
  root.innerHTML = `<main class="facilitator-shell">
    <header class="facilitator-brand">
      <img src="${mark}" width="44" height="44" alt="" />
      <span>The Daily Crumb <small>HCI tutorial</small></span>
    </header>
    <section class="setup-card receipt" aria-labelledby="receipt-title">
      <p class="eyebrow" id="receipt-session"></p>
      <h1 id="receipt-title" tabindex="-1">Debrief receipt</h1>
      <dl class="metrics">
        <div><dt>Time to article</dt><dd id="receipt-time">${row.time_to_article_s} s</dd></div>
        <div><dt>Task clicks</dt><dd id="receipt-clicks">${row.clicks_total}</dd></div>
        <div><dt>Optional trackers on</dt><dd id="receipt-trackers">${row.trackers_accepted} / ${row.trackers_total_optional}</dd></div>
      </dl>
      <div class="receipt-line">
        <h2>Optional trackers accepted</h2>
        ${accepted.length ? `<ul>${accepted.map(({ name }) => `<li>${name}</li>`).join("")}</ul>` : "<p>Zero crumbs collected.</p>"}
      </div>
      <dl class="extras">
        <div><dt>Newsletter</dt><dd>${row.newsletter_subscribed ? "Subscribed" : "Declined"}</dd></div>
        <div><dt>Notifications</dt><dd>${row.notifications_allowed ? "Allowed" : "Declined"}</dd></div>
        <div><dt>Backtracks</dt><dd>${row.backtracks}</dd></div>
      </dl>
      <fieldset class="rating">
        <legend>Overall, how easy was this task? <small>Optional</small></legend>
        <div class="rating-numbers">
          ${[1, 2, 3, 4, 5, 6, 7].map((number) => `<label><input type="radio" name="seq" value="${number}" /><span>${number}</span></label>`).join("")}
        </div>
        <div class="rating-labels"><span>1 · Very difficult</span><span>7 · Very easy</span></div>
      </fieldset>
      <div class="button-row receipt-actions">
        <button type="button" data-action="download_csv">Download CSV</button>
        <button type="button" data-action="copy_row">Copy row</button>
        <button type="button" data-action="download_json">Download event log (JSON)</button>
      </div>
      <p role="status" id="copy-status"></p>
      <button type="button" class="primary" data-action="next_participant">Next participant</button>
    </section>
  </main>`;
  root.querySelector("#receipt-session").textContent = "Participant " + row.participant_id;
  window.scrollTo(0, 0);
  root.querySelector("#receipt-title").focus({ preventScroll: true });
}
