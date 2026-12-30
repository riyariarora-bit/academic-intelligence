// Pure BKT domain logic ported from the Antigravity P0 reference implementation.
export const BKT_DEFAULTS = Object.freeze({ prior: 0.30, learn: 0.15, guess: 0.20, slip: 0.10 });

export function bktStep(pKnown, isCorrect, params = BKT_DEFAULTS) {
  if (!Number.isFinite(pKnown) || pKnown < 0 || pKnown > 1) throw new RangeError('pKnown must be between 0 and 1');
  const { learn, guess, slip } = params;
  for (const [key, value] of Object.entries({ learn, guess, slip })) {
    if (!Number.isFinite(value) || value < 0 || value > 1) throw new RangeError(`${key} must be between 0 and 1`);
  }
  let posterior;
  if (isCorrect) {
    const numerator = pKnown * (1 - slip);
    const denominator = numerator + (1 - pKnown) * guess;
    posterior = denominator === 0 ? pKnown : numerator / denominator;
  } else {
    const numerator = pKnown * slip;
    const denominator = numerator + (1 - pKnown) * (1 - guess);
    posterior = denominator === 0 ? pKnown : numerator / denominator;
  }
  return Number((posterior + (1 - posterior) * learn).toFixed(3));
}

export function computeMasteryStatus(pKnown, evidenceCount, evidenceKinds) {
  if (evidenceCount === 0) return 'not_started';
  if (pKnown >= 0.90 && evidenceCount >= 4 && evidenceKinds >= 2) return 'mastered';
  if (pKnown >= 0.70) return 'nearly_there';
  return 'developing';
}
