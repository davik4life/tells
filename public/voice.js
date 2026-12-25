import { reasonHeadline } from "./checks-view-model.js";

const FIGURES = {
  inspector: { src: "https://blowhorn.ai/assets/brand/mascot/locked-6/major-6-head.webp", alt: "Major Blowhorn, a teal rooster in a drill sergeant's campaign hat, shouting into his bullhorn" },
  bot: { src: "/assets/brand/robo-recruit.webp", alt: "Robo-Recruit, a wind-up tin-can chicken, saluting" }
};

const VERDICTS = {
  pending: {
    label: "Inspecting",
    title: "Hold still, recruit.",
    line: "Inspection in progress.",
    figure: "inspector"
  },
  likely_human: {
    label: "Human",
    title: "At ease. You pass inspection.",
    line: "Nothing here reads as a bot. Boots could use a polish.",
    figure: "inspector"
  },
  suspicious: {
    label: "Suspicious",
    title: "Fall in. A few tells showed.",
    line: "Some signals disagree. Fix the first one under Top signals, then run it again.",
    figure: "inspector"
  },
  likely_bot: {
    label: "Bot",
    title: "Busted. You read as a bot.",
    line: "Every tell is listed under Top signals. Robo-Recruit sends his regards.",
    figure: "bot"
  }
};

const COVERAGE_WORDS = { high: "High", medium: "Medium", low: "Low" };

// A likely_human class on low coverage: nothing was found, but too little could be checked to say so with confidence.
export function isInconclusive(verdict) {
  return verdict?.classification === "likely_human" && verdict.coverage?.level === "low";
}

// The coverage line under the score. The one-line verdict beside it already names the checks that did not run.
// Empty for a report without a known level, such as one saved before coverage existed.
export function coverageLine(verdict) {
  const level = verdict?.coverage?.level;
  if (!Object.hasOwn(COVERAGE_WORDS, level ?? "")) return "";
  const word = COVERAGE_WORDS[level];
  return isInconclusive(verdict)
    ? "Inconclusive. Evidence coverage: Low. Too few checks could run to confirm a person."
    : `Evidence coverage: ${word}`;
}

export function verdictVoice(classification, reasons = [], coverage = null) {
  if (isInconclusive({ classification, coverage })) {
    return {
      ...VERDICTS.likely_human,
      label: "Inconclusive",
      title: "Not so fast, recruit.",
      line: "Too few checks could run to clear you. See the checks that did not run, then run it again.",
      figure: FIGURES.inspector
    };
  }
  const voice = VERDICTS[classification] || VERDICTS.pending;
  // "Nothing here reads as a bot" is only true when the report carries no reasons.
  // When reasons exist, the card names the top signal instead of denying it.
  if (classification === "likely_human" && reasons.length) {
    const top = [...reasons].sort((a, b) => (SEVERITY_RANK[b.severity] || 0) - (SEVERITY_RANK[a.severity] || 0))[0];
    return { ...voice, line: `Top signal: ${reasonHeadline(top.id)}`, figure: FIGURES[voice.figure] };
  }
  return { ...voice, figure: FIGURES[voice.figure] };
}

const SEVERITY_RANK = { high: 3, medium: 2, low: 1 };

// The verdict card's readout. Keys match the classification the server returns (score 75 and up is
// likely_human, 45 to 74 suspicious, under 45 likely_bot; see src/report-verdict.js), plus pending while a
// run is in flight and failed when a run ended without a verdict.
const VERDICT_WORDS = {
  pending: "In progress",
  failed: "Not scored",
  likely_human: "Looks human",
  suspicious: "Hard to tell",
  likely_bot: "Looks like a bot"
};

export function verdictWord(classification) {
  return VERDICT_WORDS[classification] || VERDICT_WORDS.pending;
}

export function failureVoice(message) {
  return {
    ...VERDICTS.pending,
    label: "Failed",
    title: "Inspection failed.",
    line: `${message} Run the inspection again.`,
    figure: FIGURES.inspector
  };
}
