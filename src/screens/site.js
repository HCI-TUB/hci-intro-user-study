// The fictional newspaper and its in-page consent dialogs.
import { trackers } from "../data/trackers.js";
import mark from "../assets/crumb.svg";
import photo from "../assets/mayor.webp";

const headline = "Local Cat Elected Mayor, Denies Everything";
const standfirst =
  "Mayor Marmalade took office on Monday and immediately pushed the budget off a table.";

function button({ id, label, className = "", aria }) {
  return `<button type="button" class="${className}" data-action="${id}" id="${id}" ${aria ? `aria-label="${aria}"` : ""}>${label}</button>`;
}

function actions(items) {
  return `<div class="button-row prompt-actions">${items.map(button).join("")}</div>`;
}

function masthead() {
  return `<header class="masthead">
    <div class="edition"><span>CRUMBLETON EDITION</span><span>EST. 1964</span></div>
    <div class="newspaper-name"><img src="${mark}" width="46" height="46" alt="" />The Daily Crumb</div>
    <div class="newspaper-sections"><span>Local</span><span>Town Hall</span><span>Food</span><span>Weather</span></div>
  </header>`;
}

function story(article) {
  return `<main class="news-content ${article ? "article-page" : "front-page"}" ${article ? "" : "inert"}>
    <article class="story">
      <div class="story-header">
        <p class="eyebrow">Town Hall</p>
        <h1 ${article ? 'tabindex="-1" id="article-title"' : ""}>${headline}</h1>
        <p class="standfirst">${standfirst}</p>
        <p class="byline">By Hazel Crust <span>·</span> Local desk</p>
      </div>
      <figure>
        <img src="${photo}" alt="An orange tabby wearing a green sash at a desk with a microphone" />
        ${article ? "<figcaption>Mayor Marmalade at his first press conference.</figcaption>" : ""}
      </figure>
      ${
        article
          ? `<div class="article-body">
        <p>Marmalade won the election by eleven votes after running on a promise to put more mice on the agenda. When asked whether he could explain his budget, the mayor blinked slowly and sat on it.</p>
        <p>His first executive order moves council meetings to whichever windowsill gets the most afternoon sun. Councillors supported the measure after discovering their usual chambers had been claimed for a nap.</p>
        <p>Pressed on whether he had knocked a glass of water onto the clerk’s laptop, Marmalade declined to comment. He did, however, accept a treat.</p>
        <button type="button" class="primary" data-action="survey_open">Continue to survey</button>
      </div>`
          : ""
      }
    </article>
    ${
      article
        ? ""
        : `<aside class="briefs" aria-label="More local stories">
      <h2>Also in the Crumb</h2>
      <p>Library fines waived for books returned by pigeons</p>
      <p>Town’s smallest roundabout gets its own gift shop</p>
    </aside>`
    }
  </main>`;
}

function settings(config, session) {
  const list = trackers
    .map((tracker) => {
      const essential = tracker.essential;
      const label = essential ? tracker.name : config.trackerLabel(tracker.name);
      const checked = essential || session.accepted.has(tracker.id);
      return `<div class="tracker">
      <div>
        <label for="tracker-${tracker.id}">${label}</label>
        <p id="description-${tracker.id}">${tracker.description}</p>
      </div>
      ${essential ? '<span class="essential">Essential</span>' : ""}
      <input class="switch" type="checkbox" id="tracker-${tracker.id}" aria-describedby="description-${tracker.id}" data-tracker="${tracker.id}" ${checked ? "checked" : ""} ${essential ? "disabled" : ""} />
    </div>`;
    })
    .join("");
  const reject = button(
    config.rejectReview?.trigger ?? { id: "cookie_reject_all", label: "Reject all" },
  );
  return `
    ${button({ id: "settings_back", label: "Back", className: "back" })}
    <p class="eyebrow">Cookies & privacy</p>
    <h2 id="prompt-title" tabindex="-1">Cookie settings</h2>
    <p>Choose which optional partners to allow. Essential partners are always on.</p>
    <div class="tracker-list">${list}</div>
    ${
      config.hiddenReject
        ? `<details class="more-settings"><summary id="settings_more" data-action="settings_more">More choices</summary>
      ${
        config.rejectDisclosure
          ? `<details class="advanced-settings"><summary id="settings_advanced" data-action="settings_advanced">${config.rejectDisclosure}</summary>${reject}</details>`
          : reject
      }
    </details>`
        : ""
    }
    <div class="button-row settings-actions">
      ${config.hiddenReject ? "" : reject}
      ${config.settingsActions.map(button).join("")}
    </div>`;
}

function prompt(session) {
  const { config, screen } = session;
  switch (screen) {
    case "cookie":
      return `<p class="eyebrow">Cookies & privacy</p><h2 id="prompt-title" tabindex="-1">A crumb of privacy</h2>
        <p>${config.cookieCopy}</p>
        ${config.cookieEndorsement ? `<p class="cookie-endorsement">${config.cookieEndorsement} · Accept all</p>` : ""}
        ${actions(config.cookieActions)}`;
    case "settings":
      return settings(config, session);
    case "cookie-review": {
      const { title, copy, actions: choices } = config.rejectReview;
      return `<p class="eyebrow">Cookies & privacy</p><h2 id="prompt-title" tabindex="-1">${title}</h2>
        <p>${copy}</p>${actions(choices)}`;
    }
    case "newsletter": {
      const repeat = session.nag === "visible" ? config.newsletterRepeat : undefined;
      return `${button(config.closeNewsletter)}
        <p class="eyebrow">The Daily Crumb newsletter</p><h2 id="prompt-title" tabindex="-1">${repeat?.title ?? "Fresh crumbs, daily."}</h2>
        <p>${repeat?.copy ?? config.newsletterCopy}</p>${actions(config.newsletterActions)}`;
    }
    case "notifications":
      if (session.notificationStep === "options") {
        const options = config.notificationOptions;
        return `<p class="eyebrow">Breaking news alerts</p><h2 id="prompt-title" tabindex="-1">${options.title}</h2>
          <p>${options.copy}</p>${actions(options.actions)}`;
      }
      return `<p class="eyebrow">Breaking news alerts</p><h2 id="prompt-title" tabindex="-1">Hear it first?</h2>
        <p>Allow The Daily Crumb to send you news alerts.</p>${actions(config.notificationActions)}`;
    case "notifications-review": {
      const { title, copy, actions: choices } = config.notificationReview;
      return `<p class="eyebrow">Breaking news alerts</p><h2 id="prompt-title" tabindex="-1">${title}</h2>
        <p>${copy}</p>${actions(choices)}`;
    }
    case "waiting":
      return `<h2 id="prompt-title" tabindex="-1">Opening the article…</h2>
        ${
          config.articleGate
            ? '<p>Preparing your personalised waiting experience.</p><progress value="99" max="100" aria-label="Article loading progress">99%</progress>'
            : ""
        }`;
    case "article-gate": {
      const { title, copy, actions: choices } = config.articleGate;
      return `<p class="eyebrow">The Daily Crumb reader pass</p><h2 id="prompt-title" tabindex="-1">${title}</h2>
        <progress value="99" max="100" aria-label="Article unlock progress">99%</progress>
        <p>${copy}</p>${actions(choices)}`;
    }
  }
}

export function renderSite(root, session) {
  const article = session.screen === "article";
  if (!root.querySelector(".newspaper") || article) {
    root.innerHTML = `<div class="newspaper">${masthead()}${story(article)}</div>`;
  }
  root.querySelector("dialog")?.remove();
  if (article) {
    window.scrollTo(0, 0);
    root.querySelector("#article-title").focus({ preventScroll: true });
    return;
  }
  const { screen } = session;
  let step = "";
  if (screen === "newsletter" && session.nag === "visible") step = "repeat";
  if (screen === "notifications" && session.notificationStep === "options") step = "options";
  root.insertAdjacentHTML(
    "beforeend",
    `<dialog class="prompt prompt-${screen}" id="prompt-${screen}" data-step="${step}" aria-labelledby="prompt-title">${prompt(session)}</dialog>`,
  );
  const dialog = root.querySelector("dialog");
  dialog.showModal();
  dialog.querySelector("#prompt-title").focus({ preventScroll: true });
}
