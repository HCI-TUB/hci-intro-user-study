import { optionalTrackers } from "../data/trackers.js";

export const recallOptions = [
  ...optionalTrackers,
  { id: "newsletter", name: "Newsletter subscription" },
  { id: "notifications", name: "News alerts" },
];

export const recallResponses = [
  ...recallOptions,
  { id: "none", name: "None of these" },
  { id: "unsure", name: "Not sure" },
];

export function readSurvey(form) {
  const data = new FormData(form);
  const seq = data.get("seq");
  const count = data.get("recall_count");
  return {
    survey_status: "submitted",
    seq_1_7: seq ? Number(seq) : "",
    recall_count: count && count !== "unsure" ? Number(count) : count,
    recall_choices: data.getAll("recall_choices").join("|"),
    participant_notes: data.get("participant_notes"),
  };
}

export function renderSurvey(root) {
  root.innerHTML = `<main class="participant-shell">
    <section class="setup-card" aria-labelledby="survey-title">
      <h1 id="survey-title" tabindex="-1">After the task</h1>
      <p>Answer based on what you remember. You can leave any question blank or skip the survey.</p>
      <form id="survey-form">
        <fieldset class="rating">
          <legend>Overall, how easy was this task?</legend>
          <div class="rating-numbers">
            ${[1, 2, 3, 4, 5, 6, 7].map((number) => `<label><input type="radio" name="seq" value="${number}" /><span>${number}</span></label>`).join("")}
          </div>
          <div class="rating-labels"><span>1 · Very difficult</span><span>7 · Very easy</span></div>
        </fieldset>
        <div class="field recall-count">
          <label for="recall-count">How many optional things do you think you agreed to?</label>
          <small id="recall-count-hint">Count each optional tracker separately. Include the newsletter and news alerts if you think you agreed to them.</small>
          <select id="recall-count" name="recall_count" aria-describedby="recall-count-hint">
            <option value="">Choose an answer</option>
            ${Array.from({ length: recallOptions.length + 1 }, (_, index) => `<option value="${index}">${index}</option>`).join("")}
            <option value="unsure">Not sure</option>
          </select>
        </div>
        <fieldset class="recall-choices">
          <legend>Which optional things do you think you agreed to?</legend>
          <p>Choose all that apply.</p>
          <div class="recall-options">
            ${recallResponses.map(({ id, name }) => `<label><input type="checkbox" name="recall_choices" value="${id}" ${id === "none" || id === "unsure" ? "data-exclusive" : ""} />${name}</label>`).join("")}
          </div>
        </fieldset>
        <div class="field">
          <label for="participant-notes">Anything you’d like to add?</label>
          <textarea id="participant-notes" name="participant_notes" rows="4" aria-describedby="notes-hint"></textarea>
          <small id="notes-hint">Please leave out names or identifying details.</small>
        </div>
        <div class="button-row survey-actions">
          <button type="submit" class="primary">Submit survey</button>
          <button type="button" data-action="survey_skip">Skip survey</button>
        </div>
      </form>
    </section>
  </main>`;
  window.scrollTo(0, 0);
  root.querySelector("#survey-title").focus({ preventScroll: true });

  const choices = root.querySelector(".recall-options");
  choices.addEventListener("change", ({ target }) => {
    if (!target.checked) return;
    for (const choice of choices.querySelectorAll("input:checked")) {
      if (
        choice !== target &&
        (target.hasAttribute("data-exclusive") || choice.hasAttribute("data-exclusive"))
      ) {
        choice.checked = false;
      }
    }
  });
}
