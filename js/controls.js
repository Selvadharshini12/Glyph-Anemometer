export function connectControls(game, documentRef, canvas) {
  const bindStateAction = (id, allowedStates, action) => {
    documentRef.getElementById(id).addEventListener('click', () => {
      if (!allowedStates.includes(game.state)) return;
      action();
    });
  };

  bindStateAction('start-button', ['menu'], () => game.start());
  bindStateAction('instruction-play', ['instructions'], () => game.start());
  bindStateAction('instructions-button', ['menu'], () => game.showInstructions());
  bindStateAction('instructions-back', ['instructions'], () => game.goToMenu());
  bindStateAction('pause-button', ['playing', 'level2'], () => game.pause());
  bindStateAction('resume-button', ['paused', 'level2paused'], () => game.resume());
  bindStateAction('pause-restart', ['paused', 'level2paused'], () => game.restart());
  bindStateAction('pause-menu', ['paused', 'level2paused'], () => game.goToMenu());
  bindStateAction('complete-replay', ['complete'], () => game.replayStage());
  bindStateAction('complete-menu', ['complete'], () => game.goToMenu());
  bindStateAction('complete-next', ['complete'], () => game.nextStage());
  bindStateAction('level-complete-replay', ['levelComplete'], () => game.replayStage());
  bindStateAction('level-complete-menu', ['levelComplete'], () => game.goToMenu());
  bindStateAction('next-level-button', ['levelComplete'], () => game.showNextLevel());
  bindStateAction('level2locked-replay', ['level2locked'], () => game.replayStage());
  bindStateAction('level2locked-menu', ['level2locked'], () => game.goToMenu());
  bindStateAction('level2-gameover-restart', ['level2gameover'], () => game.restart());
  bindStateAction('level2-gameover-menu', ['level2gameover'], () => game.goToMenu());
  bindStateAction('level2-victory-replay', ['level2victory'], () => game.restart());
  bindStateAction('level2-victory-menu', ['level2victory'], () => game.goToMenu());

  documentRef.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => game.rotate(Number(button.dataset.step)));
  });

  canvas.addEventListener('click', (event) => {
    game.selectAtCanvasPoint(event.clientX, event.clientY);
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
      event.preventDefault();
      if (event.repeat) return;
      if (game.state === 'playing' || game.state === 'level2') game.pause();
      else if (game.state === 'paused') game.resume();
      else if (game.state === 'level2paused') game.resume();
      return;
    }

    if (event.key.toLowerCase() === 'r') {
      event.preventDefault();
      if (event.repeat) return;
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
