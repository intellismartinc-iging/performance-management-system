export interface ComponentChoice {
  usesGoals: boolean;
  usesBehavioral: boolean;
  /** Percents as typed. They count only when both components are chosen. */
  goalsWeight: string;
  behavioralWeight: string;
}

/** A typed percent as the fraction of the API. Anything but a whole number from 1 to 99 is not a number. */
const shareOf = (typed: string) => (/^[1-9]\d?$/.test(typed.trim()) ? Number(typed) / 100 : Number.NaN);

/**
 * The weights of the chosen components (PRD 6.6): the typed share of each, or the whole weight for
 * one. The shared schema refuses a share that is not a number, and two that do not total 1, so it
 * also refuses a cycle with no component.
 */
export function weightsOf({ usesGoals, usesBehavioral, goalsWeight, behavioralWeight }: ComponentChoice) {
  if (usesGoals && usesBehavioral) {
    return { goalsWeight: shareOf(goalsWeight), behavioralWeight: shareOf(behavioralWeight) };
  }
  return { goalsWeight: usesGoals ? 1 : 0, behavioralWeight: usesBehavioral ? 1 : 0 };
}

/** The components of some weights as people read them: "Goals Performance 50%, Behavioral Performance 50%". */
export function describeComponents(goalsWeight: number, behavioralWeight: number): string[] {
  return [
    { name: "Goals Performance", weight: goalsWeight },
    { name: "Behavioral Performance", weight: behavioralWeight },
  ]
    .filter(({ weight }) => weight > 0)
    .map(({ name, weight }) => `${name} ${Math.round(weight * 100)}%`);
}
