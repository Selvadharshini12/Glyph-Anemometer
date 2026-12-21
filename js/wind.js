import { windSpeedForAngle } from './levels.js';

export function drawWind(ctx, time, towers, targetSpeed) {
  ctx.save();
  for (let i = 0; i < 15; i++) {
    const y = 212 + i * 14 + Math.sin(time * .7 + i * .8) * 6;
    const travel = (time * 47 + i * 113) % 1120;
    const x = travel - 80;
    const length = 30 + (i % 4) * 17;
    const opacity = .08 + (i % 3) * .035;
    ctx.strokeStyle = `rgba(115, 238, 225, ${opacity})`;
    ctx.lineWidth = i % 4 === 0 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + length * .35, y - 8, x + length * .6, y + 7, x + length, y - 2);
    ctx.stroke();
  }

  for (const tower of towers) {
    const speed = windSpeedForAngle(tower.angle, targetSpeed);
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
