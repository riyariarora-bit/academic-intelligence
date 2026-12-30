export function convertToBaseUnit(value, unit, targetUnit) {
  if (!unit || unit === targetUnit) return Number(value);
  const from = String(unit).toLowerCase();
  const to = String(targetUnit).toLowerCase();
  const factors = { 'mv:v': 0.001, 'ma:a': 0.001, 'mω:ω': 0.001, 'mohm:ω': 0.001, 'mohm:ohm': 0.001, 'kω:ω': 1000 };
  const factor = factors[`${from}:${to}`];
  if (factor === undefined) throw new Error(`Unsupported unit conversion: ${unit} to ${targetUnit}`);
  return Number(value) * factor;
}

function seededNoise(seed, controlValue) {
  let h = (Number(seed) ^ Math.round(Number(controlValue) * 1000)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return ((h / 0xffffffff) * 2 - 1) * 0.02;
}

export function simulateOhmsLaw(voltageV, fixedResistance, seed) {
  if (!(voltageV >= 0) || !(fixedResistance > 0)) throw new RangeError('Voltage must be non-negative and resistance must be positive');
  return Number(Math.max(0, (voltageV / fixedResistance) * (1 + seededNoise(seed, voltageV))).toFixed(2));
}

export function calculateSlopeResistance(observations) {
  if (!Array.isArray(observations) || observations.length < 2) throw new Error('At least two observations are required');
  let sumVI = 0, sumII = 0;
  for (const observation of observations) {
    const v = Number(observation.control_value);
    const i = Number(observation.measured_value);
    if (!Number.isFinite(v) || !Number.isFinite(i)) throw new Error('Observation values must be numeric');
    sumVI += v * i; sumII += i * i;
  }
  if (sumII === 0) throw new Error('Current readings cannot all be zero');
  return Number((sumVI / sumII).toFixed(2));
}
