const connectedDocuments = new WeakSet();
const warnedDuplicateDocuments = new WeakSet();

export function connectControls(game, documentRef, canvas, sound, hud, onPreferencesChange = () => {}) {
  if (!documentRef || connectedDocuments.has(documentRef)) {
    if (documentRef && !warnedDuplicateDocuments.has(documentRef)) {
      warnedDuplicateDocuments.add(documentRef);
      console.warn('Glyph Anemometer: ignored duplicate control initialization.');
    }
    return false;
  }
  connectedDocuments.add(documentRef);
  const windowRef = documentRef.defaultView;
  if (!windowRef) throw new Error('The game window is unavailable for control initialization.');

  const bindStateAction = (id, allowedStates, action) => {
    const button = documentRef.getElementById(id);
    if (!button) throw new Error(`A game control is missing: ${id}.`);
    button.addEventListener('click', () => {
      if (!allowedStates.includes(game.state)) return;
      sound.unlock();
      sound.play('button');
      action();
    });
  };

  bindStateAction('start-button', ['menu'], () => game.start());
  bindStateAction('instruction-play', ['instructions'], () => game.start());
  bindStateAction('instructions-button', ['menu'], () => game.showInstructions());
  bindStateAction('menu-settings-button', ['menu'], () => hud.showScreen('settings'));
  bindStateAction('settings-back', ['menu'], () => hud.showScreen('menu'));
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

  const settingsSound = documentRef.getElementById('settings-sound');
  const settingsVisualEffects = documentRef.getElementById('settings-visual-effects');
  documentRef.getElementById('sound-toggle').addEventListener('click', () => {
    sound.toggle();
    settingsSound.checked = sound.enabled;
    if (sound.enabled) {
      sound.unlock();
      sound.play('button');
    }
    onPreferencesChange();
  });

  settingsSound.addEventListener('change', () => {
    sound.setEnabled(settingsSound.checked);
    settingsSound.checked = sound.enabled;
    if (sound.enabled) {
      sound.unlock();
      sound.play('button');
    }
    onPreferencesChange();
  });

  settingsVisualEffects.addEventListener('change', () => {
    game.setVisualEffectsEnabled(settingsVisualEffects.checked);
    onPreferencesChange();
  });

  documentRef.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => {
      sound.unlock();
      game.rotate(Number(button.dataset.step));
    });
  });

  canvas.addEventListener('click', (event) => {
    if (game.state === 'playing' || game.state === 'level2') sound.unlock();
    game.selectAtCanvasPoint(event.clientX, event.clientY);
  });

  windowRef.addEventListener('keydown', (event) => {
    if (isEditableTarget(event.target, windowRef)) return;

    if (event.code === 'Space') {
      if (hasVisibleButtonTarget(event.target, windowRef)) return;
      if (!['playing', 'level2', 'paused', 'level2paused'].includes(game.state)) return;
      event.preventDefault();
      if (event.repeat) return;
      sound.unlock();
      sound.play('button');
      if (game.state === 'playing' || game.state === 'level2') game.pause();
      else if (game.state === 'paused') game.resume();
      else if (game.state === 'level2paused') game.resume();
      return;
    }

    if (event.key.toLowerCase() === 'r') {
      if (!['playing', 'paused', 'level2', 'level2paused'].includes(game.state)) return;
      event.preventDefault();
      if (event.repeat) return;
      sound.unlock();
      sound.play('button');
      game.restart();
      return;
    }

    if (game.state !== 'playing' && game.state !== 'level2') return;
    if (event.repeat) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      sound.unlock();
      game.rotate(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      sound.unlock();
      game.rotate(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      sound.unlock();
      game.selectNext(1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      sound.unlock();
      game.selectNext(-1);
    }
  });
  return true;
}

function isEditableTarget(target, windowRef) {
  return target instanceof windowRef.Element
    && (target.matches('input, textarea, select, [role="textbox"]') || target.isContentEditable);
}

function hasVisibleButtonTarget(target, windowRef) {
  if (!(target instanceof windowRef.Element)) return false;
  const button = target.closest('button');
  return Boolean(button && button.getClientRects().length);
}
