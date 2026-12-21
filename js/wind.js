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
    state.warning = 'STRONG GUST APPROACHING';
  } else if (state.elapsed < 13) {
    state.phase = 'GUST';
    state.intensity = 14;
    state.warning = 'EROSION GUST ACTIVE';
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
  const gustCount = windState?.phase === 'GUST' ? 26 : windState ? 18 : 15;
  for (let i = 0; i < gustCount; i++) {
    const y = 212 + i * 14 + Math.sin(time * .7 + i * .8) * 6;
    const speed = windState ? 45 + windState.intensity * 4 : 47;
    const travel = (time * speed + i * 113) % 1120;
    const directionX = windState ? windState.direction.x : 1;
    const directionY = windState ? windState.direction.z : 0;
    const x = directionX < 0 ? 1120 - travel : travel - 80;
    const length = 30 + (i % 4) * 17 + (windState?.intensity || 0) * .7;
    const opacity = windState?.phase === 'GUST' ? .28 : windState ? .16 : .08 + (i % 3) * .035;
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

  for (const tower of towers) {
    const speed = getEffectiveWindSpeed(tower, targetSpeed, windState);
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
