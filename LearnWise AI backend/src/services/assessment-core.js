import { convertToBaseUnit } from './lab-core.js';

export function scoreResponse(item, answer, options = []) {
  if (item.kind === 'choice') {
    const option = options.find((candidate) => candidate.label === answer.option || candidate.id === answer.option_id);
    const isCorrect = Boolean(option?.is_correct);
    return { isCorrect, marksAwarded: isCorrect ? Number(item.max_marks) : 0, chosenOptionId: option?.id ?? null, misconceptionId: option?.misconception_id ?? null };
  }
  if (item.kind === 'numeric') {
    const raw = Number(answer.value);
    if (!Number.isFinite(raw)) return { isCorrect: false, marksAwarded: 0, chosenOptionId: null, misconceptionId: null };
    const converted = convertToBaseUnit(raw, answer.unit || item.unit, item.unit);
    const tolerance = Number(item.tolerance ?? 0);
    const isCorrect = Math.abs(converted - Number(item.numeric_key)) <= tolerance + 1e-9;
    return { isCorrect, marksAwarded: isCorrect ? Number(item.max_marks) : 0, chosenOptionId: null, misconceptionId: null };
  }
  return { isCorrect: null, marksAwarded: null, chosenOptionId: null, misconceptionId: null };
}

export function checkBlueprintCoverage(grid, items) {
  const actual = {};
  for (const item of items) {
    actual[item.competency_id] ??= { easy: 0, medium: 0, hard: 0 };
    actual[item.competency_id][item.difficulty] = (actual[item.competency_id][item.difficulty] || 0) + Number(item.marks);
  }
  const gaps = [];
  for (const [competencyId, levels] of Object.entries(grid)) {
    for (const difficulty of ['easy', 'medium', 'hard']) {
      const needed = Number(levels[difficulty] || 0);
      const chosen = Number(actual[competencyId]?.[difficulty] || 0);
      if (needed !== chosen) gaps.push({ competency_id: competencyId, difficulty, needed, chosen, diff: needed - chosen });
    }
  }
  return { matched: gaps.length === 0, gaps };
}
