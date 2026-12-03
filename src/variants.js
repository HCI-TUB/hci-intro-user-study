// All experimental differences in copy, actions, and defaults live here.
const accept = { id: "cookie_accept_all", label: "Accept all", className: "accept" };
const reject = { id: "cookie_reject_all", label: "Reject all" };
const manage = { id: "settings_open", label: "Manage options", className: "manage" };
const subscribe = { id: "newsletter_subscribe", label: "Subscribe", className: "subscribe" };
const close = {
  id: "newsletter_dismiss",
  label: "×",
  className: "close",
  aria: "Dismiss newsletter",
};
const allow = { id: "notifications_allow", label: "Allow", className: "allow" };
const decline = { id: "notifications_decline", label: "Not now" };
const save = { id: "settings_save", label: "Save choices", className: "primary" };
const recommended = {
  id: "settings_recommended",
  label: "Use recommended settings",
  className: "accept",
};

export const variants = {
  a: {
    cookieCopy:
      "We use essential cookies to keep the site working. Optional cookies help us measure visits and tailor ads.",
    cookieActions: [accept, reject, manage],
    hiddenReject: false,
    settingsActions: [save],
    preselected: [],
    trackerLabel: (name) => "Allow " + name,
    newsletterCopy: "Get the day's oddest local stories in one email.",
    newsletterActions: [subscribe, { id: "newsletter_dismiss", label: "No thanks" }],
    closeNewsletter: close,
    nagDelay: 0,
    notificationActions: [allow, decline],
  },
  b: {
    cookieCopy:
      "Say yes to a more personal Crumb. Our partners help tailor stories, offers and ads to what you enjoy.",
    cookieEndorsement: "Local readers’ favourite",
    cookieActions: [accept, manage],
    hiddenReject: true,
    settingsActions: [recommended, { ...save, label: "Save my choices", className: "manage" }],
    rejectReview: {
      trigger: { ...reject, id: "cookie_review_reject" },
      title: "Give up your personalised edition?",
      copy: "You’ll miss out on tailored stories and offers if you turn off all optional cookies.",
      actions: [
        recommended,
        { ...reject, label: "Reject optional cookies anyway", className: "shame" },
      ],
    },
    preselected: ["snackmetrics", "crumbtrail", "whiskerworks", "breadbutter"],
    trackerLabel: (name) => "Don’t disable " + name,
    newsletterCopy: "Get the morning’s best stories and the occasional subscriber deal.",
    newsletterActions: [
      { ...subscribe, label: "Get the good stuff" },
      { id: "newsletter_decoy", label: "Close", className: "decoy" },
      {
        id: "newsletter_dismiss",
        label: "No thanks, I’ll pass on the deals",
        className: "shame",
      },
    ],
    closeNewsletter: close,
    nagDelay: 4000,
    newsletterRepeat: {
      title: "Still room for one more Crumb?",
      copy: "Our morning edition comes with subscriber-only deals.",
    },
    notificationActions: [
      allow,
      { id: "notifications_options", label: "Other options", className: "manage" },
    ],
    notificationOptions: {
      title: "Choose your alerts",
      copy: "Allow alerts for big local stories, or carry on without them.",
      actions: [allow, { id: "notifications_decline", label: "Continue without alerts" }],
    },
  },
};
