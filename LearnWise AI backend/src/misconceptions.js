// Only misconception-tagged wrong options count. One wrong answer never confirms a misconception.
export function detectMisconception(chances, minimumChances = 2, threshold = 0.60) {
  const tagged = chances.filter(x => x.misconceptionTag && !x.tooFast);
  const counts = new Map();
  for (const item of tagged) counts.set(item.misconceptionTag, (counts.get(item.misconceptionTag) || 0) + 1);
  for (const [tag, count] of counts) {
    if (tagged.length >= minimumChances && count / tagged.length >= threshold) return { tag, ratio: Number((count / tagged.length).toFixed(2)), status: 'suspected' };
  }
  return null;
}
export function isResolved(lastThree) { return lastThree.length === 3 && lastThree.every(x => x.correct === true); }
