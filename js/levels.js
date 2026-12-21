export const LEVEL_ONE_STAGES = Object.freeze([
  Object.freeze({
    level: 1,
    stage: 1,
    title: 'The First Measure',
    targetSpeed: 40,
    towers: Object.freeze([
      Object.freeze({ name: 'Monolith I', x: 290, angle: 25, windBearing: 0 }),
      Object.freeze({ name: 'Monolith II', x: 710, angle: 210, windBearing: 0 }),
    ]),
  }),
  Object.freeze({
    level: 1,
    stage: 2,
    title: 'The Higher Measure',
    targetSpeed: 60,
    towers: Object.freeze([
      Object.freeze({ name: 'Monolith I', x: 290, angle: 25, windBearing: 0 }),
      Object.freeze({ name: 'Monolith II', x: 710, angle: 210, windBearing: 0 }),
    ]),
  }),
  Object.freeze({
    level: 1,
    stage: 3,
    title: 'The Highest Measure',
    targetSpeed: 80,
    towers: Object.freeze([
      Object.freeze({ name: 'Monolith I', x: 290, angle: 25, windBearing: 0 }),
      Object.freeze({ name: 'Monolith II', x: 710, angle: 210, windBearing: 0 }),
    ]),
  }),
]);

export const LEVEL_TWO_FOUNDATION = Object.freeze({
  level: 2,
  title: 'The Interconnected Court',
  targetSpeed: 60,
  towers: Object.freeze([
    Object.freeze({ name: 'Monolith I', x: 170, angle: 25, windBearing: 0 }),
    Object.freeze({ name: 'Monolith II', x: 390, angle: 210, windBearing: 0 }),
    Object.freeze({ name: 'Monolith III', x: 610, angle: 45, windBearing: 0 }),
    Object.freeze({ name: 'Monolith IV', x: 830, angle: 225, windBearing: 0 }),
  ]),
});

export function windSpeedForAngle(angle, targetSpeed) {
  const radians = (angle * Math.PI) / 180;
  if (targetSpeed === 80) {
    return Math.round(20 + 60 * ((1 - Math.cos(radians)) / 2));
  }
  return Math.round(20 + 40 * ((1 + Math.cos(radians)) / 2));
}

export function wrapAngle(angle) {
  return ((angle % 360) + 360) % 360;
}
