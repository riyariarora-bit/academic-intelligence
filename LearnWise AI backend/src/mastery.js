// Bayesian Knowledge Tracing defaults from the project specification.
export const BKT = Object.freeze({ prior: 0.30, learn: 0.15, guess: 0.20, slip: 0.10 });
export function updateMastery(prior, correct, p = BKT) {
  const P = Math.min(0.999999, Math.max(0.000001, Number(prior)));
  const numerator = correct ? P * (1 - p.slip) : P * p.slip;
  const denominator = correct ? numerator + (1 - P) * p.guess : numerator + (1 - P) * (1 - p.guess);
  const posterior = numerator / denominator;
  return Number((posterior + (1 - posterior) * p.learn).toFixed(3));
}
export function masteryStatus(probability, evidenceCount, activityKinds) {
  if (probability >= 0.90 && evidenceCount >= 4 && activityKinds >= 2) return 'mastered';
  if (probability >= 0.70) return 'nearly_there';
  return 'learning';
}
