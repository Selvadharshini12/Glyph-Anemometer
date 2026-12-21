export function connectControls(game, documentRef, canvas) {
  documentRef.getElementById('start-button').addEventListener('click', () => game.start());
  documentRef.getElementById('instruction-play').addEventListener('click', () => game.start());
  documentRef.getElementById('instructions-button').addEventListener('click', () => game.showInstructions());
  documentRef.getElementById('instructions-back').addEventListener('click', () => game.goToMenu());
  documentRef.getElementById('pause-button').addEventListener('click', () => game.pause());
  documentRef.getElementById('resume-button').addEventListener('click', () => game.resume());
  documentRef.getElementById('pause-restart').addEventListener('click', () => game.restart());
  documentRef.getElementById('pause-menu').addEventListener('click', () => game.goToMenu());
  documentRef.getElementById('complete-replay').addEventListener('click', () => game.replayStage());
  documentRef.getElementById('complete-menu').addEventListener('click', () => game.goToMenu());
  documentRef.getElementById('complete-next').addEventListener('click', () => game.nextStage());
  documentRef.getElementById('level-complete-replay').addEventListener('click', () => game.replayStage());
  documentRef.getElementById('level-complete-menu').addEventListener('click', () => game.goToMenu());
  documentRef.getElementById('next-level-button').addEventListener('click', () => game.showNextLevel());
  documentRef.getElementById('level2locked-replay').addEventListener('click', () => game.replayStage());
  documentRef.getElementById('level2locked-menu').addEventListener('click', () => game.goToMenu());
  documentRef.getElementById('level2-gameover-restart').addEventListener('click', () => game.restart());
  documentRef.getElementById('level2-gameover-menu').addEventListener('click', () => game.goToMenu());
  documentRef.getElementById('level2-victory-replay').addEventListener('click', () => game.restart());
  documentRef.getElementById('level2-victory-menu').addEventListener('click', () => game.goToMenu());

  documentRef.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => game.rotate(Number(button.dataset.step)));
  });

  canvas.addEventListener('click', (event) => {
    game.selectAtCanvasPoint(event.clientX, event.clientY);
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
      event.preventDefault();
      if (game.state === 'playing' || game.state === 'level2') game.pause();
      else if (game.state === 'paused') game.resume();
      else if (game.state === 'level2paused') game.resume();
      return;
    }

    if (event.key.toLowerCase() === 'r') {
      if (game.state === 'playing' || game.state === 'paused' || game.state === 'level2' || game.state === 'level2paused') game.restart();
      return;
    }

    if (game.state !== 'playing' && game.state !== 'level2') return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      game.rotate(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      game.rotate(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      game.selectNext(1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      game.selectNext(-1);
    }
  });
}
