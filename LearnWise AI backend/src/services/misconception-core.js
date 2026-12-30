export function evaluateMisconceptionStatus(currentStatus, chances, shown, consecutiveCorrect) {
  if (consecutiveCorrect >= 3 && ['suspected', 'confirmed'].includes(currentStatus)) return 'resolved';
  if (currentStatus === 'confirmed' || currentStatus === 'rejected') return currentStatus;
  if (chances >= 2 && shown / chances >= 0.6) return 'suspected';
  if (chances >= 1 && shown >= 1) return 'watching';
  return 'none';
}

export function choosePracticeDifficulty(pKnown) {
  if (pKnown < 0.40) return 'easy';
  if (pKnown <= 0.75) return 'medium';
  return 'hard';
}

export function rankPracticeTarget({ confirmedMisconception, masteryStates = [] }) {
  if (confirmedMisconception?.competencyId) return { competencyId: confirmedMisconception.competencyId, reason: 'confirmed_misconception' };
  const eligible = masteryStates.filter((state) => Number(state.prerequisiteMastery ?? 1) > 0.70);
  eligible.sort((a, b) => Number(a.pKnown ?? 0.30) - Number(b.pKnown ?? 0.30));
  if (!eligible.length) return null;
  return { competencyId: eligible[0].competencyId, reason: 'lowest_mastery' };
}
