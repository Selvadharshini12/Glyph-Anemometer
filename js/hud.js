const SCREEN_IDS = ['screen-menu', 'screen-instructions', 'screen-game', 'screen-pause', 'screen-complete'];

export class HUD {
  constructor(documentRef) {
    this.screens = Object.fromEntries(SCREEN_IDS.map((id) => [id, documentRef.getElementById(id)]));
    this.target = documentRef.getElementById('target-speed');
    this.timer = documentRef.getElementById('timer-value');
    this.selected = documentRef.getElementById('selected-tower');
    this.angle = documentRef.getElementById('rotor-angle');
    this.progressLabel = documentRef.getElementById('progress-label');
    this.progressFill = documentRef.getElementById('progress-fill');
    this.message = documentRef.getElementById('game-message');
  }

  showScreen(state) {
    const visible = {
      menu: ['screen-menu'],
      instructions: ['screen-instructions'],
      playing: ['screen-game'],
      paused: ['screen-game', 'screen-pause'],
      complete: ['screen-complete'],
    }[state] || ['screen-menu'];

    for (const [id, element] of Object.entries(this.screens)) {
      element.hidden = !visible.includes(id);
    }
  }

  update(snapshot) {
    this.target.textContent = String(snapshot.targetSpeed);
    this.timer.textContent = formatTime(snapshot.elapsed);
    this.selected.textContent = snapshot.selectedName.toUpperCase();
    this.angle.textContent = `${String(snapshot.selectedAngle).padStart(3, '0')}°`;
    this.progressLabel.textContent = `${snapshot.inTune} / ${snapshot.total} IN TUNE`;
    this.progressFill.style.width = `${(snapshot.inTune / snapshot.total) * 100}%`;
    this.message.textContent = snapshot.message;
  }
}

function formatTime(seconds) {
  const wholeSeconds = Math.floor(seconds);
  const minutes = Math.floor(wholeSeconds / 60);
  const remainder = wholeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}
