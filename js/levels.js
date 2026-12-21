export const FIRST_STAGE = Object.freeze({
  level: 1,
  stage: 1,
  title: 'The First Measure',
  targetSpeed: 40,
  towers: [
    { name: 'Monolith I', x: 290, angle: 25, windBearing: 0 },
    { name: 'Monolith II', x: 710, angle: 210, windBearing: 0 },
  ],
});

export function windSpeedForAngle(angle) {
  const radians = (angle * Math.PI) / 180;
  return Math.round(20 + 40 * ((1 + Math.cos(radians)) / 2));
}

export function wrapAngle(angle) {
  return ((angle % 360) + 360) % 360;
}
