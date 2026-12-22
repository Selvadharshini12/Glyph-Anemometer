const BEAM_CENTER_X = 500;
const BEAM_CENTER_Y = 395;
const BEAM_HALF_LENGTH = 265;
const MAX_TILT = .25;
const WARNING_OFFSET = 17;
const CRITICAL_OFFSET = 25;

export function createCrystalState() {
  return {
    beamAngle: 0,
    offset: 0,
    velocity: 0,
    stability: 100,
    warning: '',
  };
}

export function updateCrystalState(crystal, towers, windState, deltaSeconds) {
  const radians = Math.PI / 180;
  const windAngle = Math.atan2(windState.direction.z, windState.direction.x);
  const gustStrength = windState.intensity / 14;
  let torque = 0;

  for (const tower of towers) {
    const lever = (tower.x - BEAM_CENTER_X) / 330;
    const rotorFacing = Math.abs(Math.cos(tower.angle * radians - windAngle));
    torque += lever * rotorFacing;
  }

  const targetAngle = clamp((torque / towers.length) * gustStrength * .75, -MAX_TILT, MAX_TILT);
  const delta = Math.min(deltaSeconds, .05);
  crystal.beamAngle += (targetAngle - crystal.beamAngle) * Math.min(1, delta * 2.8);

  const targetOffset = Math.tan(crystal.beamAngle) * 170;
  const acceleration = (targetOffset - crystal.offset) * 4.2 - crystal.velocity * 2.8;
  crystal.velocity += acceleration * delta;
  crystal.offset = clamp(crystal.offset + crystal.velocity * delta, -BEAM_HALF_LENGTH + 32, BEAM_HALF_LENGTH - 32);
  crystal.stability = Math.round(clamp(100 - Math.abs(crystal.offset) * 1.8, 0, 100));
  crystal.warning = Math.abs(crystal.offset) >= CRITICAL_OFFSET
    ? 'CRYSTAL UNSTABLE — CORRECT THE BEAM'
    : Math.abs(crystal.offset) >= WARNING_OFFSET
      ? 'CRYSTAL DRIFTING — REBALANCE ROTORS'
      : '';
  return crystal;
}

export function drawCrystalBeam(ctx, crystal, time, showEffects = true) {
  const pulse = showEffects ? .5 + Math.sin(time * 2) * .12 : 0;
  ctx.save();
  ctx.translate(BEAM_CENTER_X, BEAM_CENTER_Y);
  ctx.rotate(crystal.beamAngle);
  const gradient = ctx.createLinearGradient(0, -12, 0, 12);
  gradient.addColorStop(0, '#d7b27a');
  gradient.addColorStop(.45, '#795d40');
  gradient.addColorStop(1, '#3f3429');
  ctx.fillStyle = gradient;
  ctx.shadowColor = showEffects ? `rgba(121, 222, 216, ${pulse * .32})` : 'transparent';
  ctx.shadowBlur = showEffects ? 7 + pulse * 5 : 0;
  ctx.strokeStyle = 'rgba(255, 222, 164, .78)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-BEAM_HALF_LENGTH, -8);
  ctx.lineTo(BEAM_HALF_LENGTH, -8);
  ctx.lineTo(BEAM_HALF_LENGTH - 8, 8);
  ctx.lineTo(-BEAM_HALF_LENGTH + 8, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#584633';
  ctx.beginPath();
  ctx.moveTo(-20, 10);
  ctx.lineTo(20, 10);
  ctx.lineTo(0, 42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d7ad6d';
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  if (showEffects) {
    ctx.strokeStyle = `rgba(121, 222, 216, ${pulse})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCrystal(ctx, crystal, time, showEffects = true) {
  const beamX = BEAM_CENTER_X + crystal.offset * Math.cos(crystal.beamAngle);
  const beamY = BEAM_CENTER_Y + crystal.offset * Math.sin(crystal.beamAngle);
  const bob = showEffects ? Math.sin(time * 2.6) * 2 : 0;
  const crystalY = beamY - 24 + bob;
  if (showEffects) {
    const pulse = .5 + Math.sin(time * 2.4) * .5;
    const glowRadius = 34 + pulse * 8;
    const glow = ctx.createRadialGradient(beamX, crystalY, 2, beamX, crystalY, glowRadius);
    glow.addColorStop(0, `rgba(113, 246, 232, ${.36 + pulse * .2})`);
    glow.addColorStop(1, 'rgba(113, 246, 232, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(beamX, crystalY, glowRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(beamX, crystalY);
  ctx.rotate(crystal.beamAngle);
  const facet = ctx.createLinearGradient(-12, -16, 12, 14);
  facet.addColorStop(0, '#e1fffc');
  facet.addColorStop(.35, '#7cebe1');
  facet.addColorStop(1, '#2da7a9');
  ctx.fillStyle = facet;
  ctx.strokeStyle = 'rgba(227, 255, 250, .9)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -19);
  ctx.lineTo(13, -5);
  ctx.lineTo(8, 13);
  ctx.lineTo(0, 19);
  ctx.lineTo(-8, 13);
  ctx.lineTo(-13, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(242, 255, 252, .72)';
  ctx.beginPath();
  ctx.moveTo(0, -17);
  ctx.lineTo(0, 16);
  ctx.moveTo(-10, -5);
  ctx.lineTo(0, 3);
  ctx.lineTo(10, -5);
  ctx.stroke();
  ctx.restore();
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
