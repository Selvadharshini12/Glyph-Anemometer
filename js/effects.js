const WIDTH = 1000;
const HEIGHT = 620;
const desertBackgrounds = new WeakMap();

export function drawDesert(ctx, time, showParticles = true) {
  const canvas = ctx.canvas;
  if (!canvas) {
    drawDesertBackground(ctx);
    if (showParticles) drawDesertParticles(ctx, time);
    return;
  }

  let background = desertBackgrounds.get(canvas);
  if (!background) {
    background = canvas.ownerDocument.createElement('canvas');
    background.width = WIDTH;
    background.height = HEIGHT;
    drawDesertBackground(background.getContext('2d'));
    desertBackgrounds.set(canvas, background);
  }

  ctx.drawImage(background, 0, 0);
  if (showParticles) drawDesertParticles(ctx, time);
}

function drawDesertBackground(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#d9af71');
  sky.addColorStop(.52, '#c59155');
  sky.addColorStop(1, '#a66f3d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const glow = ctx.createRadialGradient(744, 156, 5, 744, 156, 245);
  glow.addColorStop(0, 'rgba(255, 226, 164, .72)');
  glow.addColorStop(.25, 'rgba(249, 207, 135, .23)');
  glow.addColorStop(1, 'rgba(249, 207, 135, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(440, 0, 500, 400);
  ctx.fillStyle = 'rgba(255, 229, 174, .74)';
  ctx.beginPath();
  ctx.arc(744, 157, 31, 0, Math.PI * 2);
  ctx.fill();

  drawRidge(ctx, '#b17f4b', 362, 42, .0034, 0);
  drawRidge(ctx, '#bd8850', 408, 29, .0045, 1.7);
  drawRidge(ctx, '#d1a063', 463, 24, .006, 3.2);

  const ground = ctx.createLinearGradient(0, 425, 0, HEIGHT);
  ground.addColorStop(0, '#d6a461');
  ground.addColorStop(1, '#bc8047');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 425, WIDTH, HEIGHT - 425);
  drawRidge(ctx, '#d9aa6a', 450, 13, .007, 2.4);

  ctx.strokeStyle = 'rgba(255, 224, 169, .15)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 13; i++) {
    const x = (i * 93 + 27) % WIDTH;
    const y = 480 + ((i * 47) % 110);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 25, y - 5, x + 61, y);
    ctx.stroke();
  }
}

function drawDesertParticles(ctx, time) {
  for (let i = 0; i < 23; i++) {
    const drift = (time * (7 + (i % 5) * 2) + i * 139) % (WIDTH + 40);
    const y = 90 + ((i * 71) % 420) + Math.sin(time * .55 + i) * 4;
    ctx.fillStyle = `rgba(255, 239, 204, ${.1 + (i % 3) * .035})`;
    ctx.beginPath();
    ctx.arc(drift - 20, y, i % 4 === 0 ? 1.5 : .8, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawSandErosion(ctx, time, towers, windState) {
  if (!windState) return;
  const strong = windState.phase === 'GUST';
  ctx.save();
  for (const tower of towers) {
    const x = tower.x;
    ctx.fillStyle = strong ? 'rgba(91, 58, 31, .24)' : 'rgba(118, 78, 43, .13)';
    ctx.beginPath();
    ctx.ellipse(x - 6, 463, 58 + windState.intensity * 1.2, 8 + (strong ? 5 : 2), -.02, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = strong ? 'rgba(255, 219, 163, .38)' : 'rgba(255, 219, 163, .18)';
    ctx.lineWidth = strong ? 1.8 : 1;
    for (let i = 0; i < (strong ? 7 : 4); i++) {
      const drift = ((time * (30 + windState.intensity * 2) + i * 17) % 70) - 35;
      ctx.beginPath();
      ctx.moveTo(x - 44 + drift, 454 - i * 2);
      ctx.quadraticCurveTo(x - 10 + drift * .25, 446 - i * 3, x + 28 + drift * .55, 452 - i * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawRidge(ctx, color, baseline, amplitude, frequency, phase) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT);
  ctx.lineTo(0, baseline);
  for (let x = 0; x <= WIDTH; x += 8) {
    const y = baseline + Math.sin(x * frequency + phase) * amplitude
      + Math.sin(x * frequency * .43 + phase * 2) * amplitude * .55;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.closePath();
  ctx.fill();
}
