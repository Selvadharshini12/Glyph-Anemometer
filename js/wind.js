import { windSpeedForAngle } from './levels.js';

const DIRECTIONS = [
  { name: 'EAST', x: 1, z: 0 },
  { name: 'WEST', x: -1, z: 0 },
  { name: 'NORTH', x: 0, z: -1 },
  { name: 'SOUTH', x: 0, z: 1 },
  { name: 'NORTH-EAST', x: .72, z: -.72 },
  { name: 'NORTH-WEST', x: -.72, z: -.72 },
];

export function createWindState() {
  return {
    elapsed: 0,
    cycle: 0,
    directionIndex: 0,
    direction: DIRECTIONS[0],
    intensity: 4,
    phase: 'CALM',
    warning: '',
    seed: 173,
  };
}

export function updateWindState(state, deltaSeconds) {
  state.elapsed += deltaSeconds;
  if (state.elapsed < 6) {
    state.phase = 'CALM';
    state.intensity = 4;
    state.warning = '';
  } else if (state.elapsed < 9) {
    state.phase = 'WARNING';
    state.intensity = 8;
    state.warning = 'GUST SOON — WATCH CRYSTAL';
  } else if (state.elapsed < 13) {
    state.phase = 'GUST';
    state.intensity = 14;
    state.warning = 'GUST ACTIVE — COUNTER-TUNE';
  } else if (state.elapsed < 16) {
    state.phase = 'SETTLING';
    state.intensity = 6;
    state.warning = '';
  } else {
    state.elapsed = 0;
    state.cycle += 1;
    state.seed = (state.seed * 1664525 + 1013904223) >>> 0;
    state.directionIndex = state.seed % DIRECTIONS.length;
    state.direction = DIRECTIONS[state.directionIndex];
    state.phase = 'CALM';
    state.intensity = 4;
    state.warning = '';
  }
  return state;
}

export function getEffectiveWindSpeed(tower, targetSpeed, windState) {
  const base = windSpeedForAngle(tower.angle, targetSpeed);
  if (!windState) return base;
  const towerVectorX = tower.x / 500 - 1;
  const towerVectorZ = 0;
  const alignment = towerVectorX * windState.direction.x + towerVectorZ * windState.direction.z;
  const directionalOffset = Math.round(alignment * windState.intensity * .65);
  const gustOffset = windState.phase === 'GUST' ? Math.round(Math.sin(tower.x * .013 + windState.elapsed) * 4) : 0;
  return Math.max(20, Math.min(95, base + directionalOffset + gustOffset));
}

export function drawWind(ctx, time, towers, targetSpeed, windState) {
  ctx.save();
  const gustStrength = visualGustStrength(windState);
  const gustCount = 15 + Math.round(gustStrength * 13);
  const directionX = windState ? windState.direction.x : 1;
  const directionY = windState ? windState.direction.z : 0;
  const gustSpeed = 47 + gustStrength * 34;
  const particleSpeed = 12 + gustStrength * 42;
  const gustIntensity = windState ? windState.intensity : 0;
  const particleOpacity = .1 + gustStrength * .23;
  for (let i = 0; i < gustCount; i++) {
    const y = 212 + i * 14 + Math.sin(time * .7 + i * .8) * 6;
    const travel = (time * gustSpeed + i * 113) % 1120;
    const x = directionX < 0 ? 1120 - travel : travel - 80;
    const length = 30 + (i % 4) * 17 + gustIntensity * .7;
    const opacity = .07 + gustStrength * .2 + (i % 3) * .018;
    ctx.strokeStyle = `rgba(115, 238, 225, ${opacity})`;
    ctx.lineWidth = i % 4 === 0 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(
      x + directionX * length * .35 + directionY * 8,
      y + directionY * length * .35 - directionX * 8,
      x + directionX * length * .6 - directionY * 7,
      y + directionY * length * .6 + directionX * 7,
      x + directionX * length,
      y + directionY * length,
    );
    ctx.stroke();
  }

  for (let i = 0; i < 32; i++) {
    const driftX = positiveModulo(i * 73 + time * particleSpeed * directionX, 1060);
    const driftY = positiveModulo(i * 47 + time * particleSpeed * directionY, 620);
    const x = directionX < 0 ? 1060 - driftX : driftX - 30;
    const y = 205 + (driftY % 300);
    const radius = .6 + (i % 4) * .35 + gustStrength * .45;
    ctx.fillStyle = `rgba(255, 224, 169, ${particleOpacity})`;
    ctx.beginPath();
    ctx.ellipse(x, y, radius * (1 + gustStrength), radius, Math.atan2(directionY, directionX), 0, Math.PI * 2);
    ctx.fill();
  }

  for (const tower of towers) {
    const speed = tower.reading ?? getEffectiveWindSpeed(tower, targetSpeed, windState);
    const arc = Math.max(.18, speed / 60);
    const radius = 38 + arc * 16;
    const pulse = .5 + Math.sin(time * 2.1 + tower.x) * .12;
    ctx.strokeStyle = `rgba(119, 239, 225, ${pulse * .32})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(tower.x, 277, radius, Math.PI * 1.08, Math.PI * (1.08 + arc * .62));
    ctx.stroke();
  }
  ctx.restore();
}

function positiveModulo(value, divisor) {
  return ((value % divisor) + divisor) % divisor;
}

function visualGustStrength(windState) {
  if (!windState) return .16;
  if (windState.phase === 'WARNING') return .2 + Math.min(1, (windState.elapsed - 6) / 3) * .45;
  if (windState.phase === 'GUST') return .8 + Math.sin(windState.elapsed * 3) * .12;
  if (windState.phase === 'SETTLING') return .7 * Math.max(0, 1 - (windState.elapsed - 13) / 3);
  return .16;
}
