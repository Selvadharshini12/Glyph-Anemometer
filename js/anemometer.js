import { windSpeedForAngle } from './levels.js';
import { getEffectiveWindSpeed } from './wind.js';

export function drawTower(ctx, tower, index, selected, time, targetSpeed, windState) {
  const x = tower.x;
  const baseY = 462;
  const rotorY = 286;
  const speed = tower.reading ?? (windState
    ? getEffectiveWindSpeed(tower, targetSpeed, windState)
    : windSpeedForAngle(tower.angle, targetSpeed));

  ctx.save();
  if (selected) {
    const halo = ctx.createRadialGradient(x, 360, 12, x, 360, 145);
    halo.addColorStop(0, 'rgba(93, 222, 208, .15)');
    halo.addColorStop(1, 'rgba(93, 222, 208, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - 150, 200, 300, 300);
  }

  drawGauge(ctx, x, 164, speed, targetSpeed, selected, time);
  drawStonework(ctx, x, baseY);
  drawInscription(ctx, x, baseY);
  drawRotor(ctx, x, rotorY, tower.visualAngle ?? tower.angle, selected, time);

  ctx.textAlign = 'center';
  ctx.fillStyle = selected ? '#302316' : 'rgba(48, 36, 24, .88)';
  ctx.font = '10px Consolas, monospace';
  const romanNames = ['I', 'II', 'III', 'IV'];
  ctx.fillText(`MONOLITH ${romanNames[index] || String(index + 1)}`, x, 495);
  ctx.fillStyle = 'rgba(48, 36, 24, .82)';
  ctx.font = '8px Consolas, monospace';
  ctx.fillText(`ROTOR ${String(Math.round(tower.angle)).padStart(3, '0')}°`, x, 510);
  ctx.restore();
}

function drawGauge(ctx, x, y, speed, targetSpeed, selected, time) {
  const aligned = speed === targetSpeed;
  const pulse = .5 + Math.sin(time * 4.2) * .5;
  ctx.save();
  ctx.shadowColor = aligned
    ? `rgba(100, 235, 219, ${.35 + pulse * .3})`
    : selected ? 'rgba(100, 235, 219, .28)' : 'rgba(30, 21, 12, .25)';
  ctx.shadowBlur = aligned ? 12 + pulse * 10 : selected ? 18 : 8;
  ctx.fillStyle = 'rgba(35, 31, 26, .91)';
  ctx.beginPath();
  ctx.roundRect(x - 53, y - 33, 106, 66, 4);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = aligned
    ? `rgba(121, 222, 216, ${.7 + pulse * .3})`
    : selected ? 'rgba(121, 222, 216, .65)' : 'rgba(238, 196, 128, .35)';
  ctx.lineWidth = aligned ? 1.6 : 1;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(219, 201, 168, .7)';
  ctx.font = '8px Consolas, monospace';
  ctx.fillText('WIND SPEED', x, y - 15);
  ctx.fillStyle = aligned ? '#79ded8' : '#f3ddb1';
  ctx.font = '24px Consolas, monospace';
  ctx.fillText(String(speed), x - 5, y + 14);
  ctx.fillStyle = 'rgba(219, 201, 168, .72)';
  ctx.font = '8px Consolas, monospace';
  ctx.fillText('KN', x + 31, y + 12);
  if (aligned) {
    ctx.fillStyle = `rgba(121, 222, 216, ${.65 + pulse * .35})`;
    ctx.beginPath();
    ctx.moveTo(x + 39, y - 23);
    ctx.lineTo(x + 43, y - 19);
    ctx.lineTo(x + 39, y - 15);
    ctx.lineTo(x + 35, y - 19);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawStonework(ctx, x, baseY) {
  ctx.save();
  ctx.shadowColor = 'rgba(48, 30, 16, .3)';
  ctx.shadowBlur = 19;
  ctx.shadowOffsetY = 10;

  const stone = ctx.createLinearGradient(x - 57, 0, x + 58, 0);
  stone.addColorStop(0, '#453a31');
  stone.addColorStop(.16, '#655043');
  stone.addColorStop(.57, '#504238');
  stone.addColorStop(1, '#352f2a');
  ctx.fillStyle = stone;
  ctx.beginPath();
  ctx.moveTo(x - 59, baseY);
  ctx.lineTo(x - 44, 322);
  ctx.lineTo(x - 34, 309);
  ctx.lineTo(x + 34, 309);
  ctx.lineTo(x + 44, 322);
  ctx.lineTo(x + 59, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowOffsetY = 0;

  ctx.fillStyle = 'rgba(240, 197, 131, .17)';
  ctx.beginPath();
  ctx.moveTo(x - 44, 322);
  ctx.lineTo(x - 35, 315);
  ctx.lineTo(x - 35, baseY);
  ctx.lineTo(x - 59, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(17, 16, 15, .24)';
  ctx.beginPath();
  ctx.moveTo(x + 34, 309);
  ctx.lineTo(x + 44, 322);
  ctx.lineTo(x + 59, baseY);
  ctx.lineTo(x + 43, baseY);
  ctx.closePath();
  ctx.fill();

  const cap = ctx.createLinearGradient(x - 43, 0, x + 43, 0);
  cap.addColorStop(0, '#877052');
  cap.addColorStop(.5, '#b08b5e');
  cap.addColorStop(1, '#53463a');
  ctx.fillStyle = cap;
  ctx.beginPath();
  ctx.moveTo(x - 42, 323);
  ctx.lineTo(x - 37, 306);
  ctx.lineTo(x + 37, 306);
  ctx.lineTo(x + 42, 323);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(237, 190, 119, .34)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - 33, 331);
  ctx.lineTo(x + 33, 331);
  ctx.moveTo(x - 50, 447);
  ctx.lineTo(x + 50, 447);
  ctx.stroke();
  ctx.restore();
}

function drawInscription(ctx, x, baseY) {
  const glyphs = ['◈', '⌁', '⋮'];
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = 'rgba(227, 183, 118, .61)';
  ctx.fillText(glyphs[0], x, 367);
  ctx.font = '14px Georgia, serif';
  ctx.fillText(glyphs[1], x, 392);
  ctx.fillText(glyphs[2], x, 416);
  ctx.strokeStyle = 'rgba(232, 194, 139, .22)';
  ctx.beginPath();
  ctx.moveTo(x - 22, 428);
  ctx.lineTo(x + 22, 428);
  ctx.stroke();
  ctx.restore();
}

function drawRotor(ctx, x, y, angle, selected, time) {
  const rotation = ((angle + Math.sin(time * 1.1) * 1.5) * Math.PI) / 180;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#b78b4e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 19);
  ctx.lineTo(0, 48);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 221, 158, .45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-2, 20);
  ctx.lineTo(-2, 47);
  ctx.stroke();

  if (selected) {
    ctx.strokeStyle = 'rgba(121, 222, 216, .35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 45, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let blade = 0; blade < 3; blade++) {
    const a = rotation + blade * (Math.PI * 2 / 3);
    const startX = Math.cos(a) * 5;
    const startY = Math.sin(a) * 5;
    const endX = Math.cos(a) * 31;
    const endY = Math.sin(a) * 31;
    ctx.strokeStyle = '#c99b59';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.fillStyle = '#d7ad6d';
    ctx.strokeStyle = '#3a3026';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 36, Math.sin(a) * 36, 7, 11, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 225, 167, .63)';
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 34, Math.sin(a) * 34, 2.2, 6, a, 0, Math.PI * 2);
    ctx.fill();
  }

  const hub = ctx.createRadialGradient(-2, -3, 1, 0, 0, 8);
  hub.addColorStop(0, '#ffe4a9');
  hub.addColorStop(.5, '#c28e49');
  hub.addColorStop(1, '#58402b');
  ctx.fillStyle = hub;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 237, 197, .72)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}
