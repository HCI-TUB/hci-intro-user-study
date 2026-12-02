// Fictional partners in the settings panel, in display order.
export const trackers = [
  {
    id: "snackmetrics",
    name: "Snackmetrics",
    description: "Counts visits and article reads.",
  },
  {
    id: "crumbtrail",
    name: "CrumbTrail Ads",
    description: "Shows ads based on articles you read.",
  },
  {
    id: "pawprint",
    name: "PawPrint Analytics",
    description: "Measures how far readers scroll.",
  },
  {
    id: "whiskerworks",
    name: "WhiskerWorks Partners",
    description: "Shares reading interests with partners.",
  },
  {
    id: "meowmeasure",
    name: "MeowMeasure",
    description: "Measures clicks on recommended stories.",
  },
  {
    id: "breadbutter",
    name: "Bread & Butter Targeting",
    description: "Personalises offers based on browsing.",
  },
  {
    id: "pigeon",
    name: "Pigeon Pixel",
    description: "Remembers your privacy choices.",
    essential: true,
  },
  {
    id: "yeasty",
    name: "Yeasty Insights",
    description: "Keeps pages working during your visit.",
    essential: true,
  },
];

export const optionalTrackers = trackers.filter((tracker) => !tracker.essential);
