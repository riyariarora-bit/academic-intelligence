export function verifyWorkedExampleNumbers(part) {
  const text = part.activity || '';
  const v = text.match(/V\s*=\s*(\d+(?:\.\d+)?)/i);
  const r = text.match(/R\s*=\s*(\d+(?:\.\d+)?)/i);
  const i = text.match(/I\s*=\s*(\d+(?:\.\d+)?)/i);
  if (!v || !r || !i || Number(r[1]) === 0) return part;
  const expected = Number((Number(v[1]) / Number(r[1])).toFixed(2));
  const claimed = Number(i[1]);
  return Math.abs(claimed - expected) > 0.01 ? { ...part, needs_review: true, calculated_note: `Calculated I = ${expected} A (draft had ${claimed} A)` } : part;
}

export function normalizePlanMinutes(parts, targetMinutes) {
  const sum = parts.reduce((total, part) => total + Number(part.min), 0);
  const difference = sum - targetMinutes;
  if (difference === 0) return { parts, adjusted: false, adjustment_note: null };
  if (Math.abs(difference) > 5 || !parts.length) return { parts, adjusted: false, adjustment_note: null, mismatch: true };
  const updated = parts.map((part) => ({ ...part }));
  const practiceIndex = updated.findIndex((part) => /practice/i.test(part.title));
  const index = practiceIndex >= 0 ? practiceIndex : updated.length - 1;
  updated[index].min = Math.max(1, updated[index].min - difference);
  const finalTotal = updated.reduce((total, part) => total + part.min, 0);
  if (finalTotal !== targetMinutes) return { parts: updated, adjusted: true, adjustment_note: 'Review duration allocation manually.', mismatch: true };
  return { parts: updated, adjusted: true, adjustment_note: `Practice time adjusted to match ${targetMinutes} minutes.` };
}
