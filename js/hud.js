const SCREEN_IDS = ['screen-menu', 'screen-instructions', 'screen-game', 'screen-pause', 'screen-complete', 'screen-level-complete', 'screen-level2locked'];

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
    this.stageIndex = documentRef.querySelector('.stage-index');
    this.stageTitle = documentRef.querySelector('.stage-label b');
    this.stageSubtitle = documentRef.querySelector('.stage-label small');
    this.footerTarget = documentRef.querySelector('.footer strong');
    this.completeEyebrow = documentRef.querySelector('.completion-card .eyebrow');
    this.completeCopy = documentRef.querySelector('.completion-card .screen-copy');
    this.completeReplay = documentRef.getElementById('complete-replay');
    this.completeNext = documentRef.getElementById('complete-next');
    this.menuStage = documentRef.querySelector('.menu-foot span:last-child');
  }

  showScreen(state) {
    const visible = {
      menu: ['screen-menu'],
      instructions: ['screen-instructions'],
      playing: ['screen-game'],
      paused: ['screen-game', 'screen-pause'],
      complete: ['screen-complete'],
      levelComplete: ['screen-level-complete'],
      level2locked: ['screen-level2locked'],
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
    this.stageIndex.textContent = String(snapshot.stageNumber).padStart(2, '0');
    this.stageTitle.textContent = snapshot.stageTitle.toUpperCase();
    this.stageSubtitle.textContent = `LEVEL I · STAGE ${snapshot.stageNumber}`;
    this.footerTarget.textContent = `${snapshot.targetSpeed} KN`;
    this.menuStage.textContent = `STAGE ${String(snapshot.stageNumber).padStart(2, '0')}`;
    this.completeEyebrow.lastChild.textContent = ' THE COURT IS IN HARMONY';
    this.completeCopy.innerHTML = `Both instruments sing at <b>${snapshot.targetSpeed} knots</b>.<br>Stage ${snapshot.stageNumber} is complete.`;
    this.completeReplay.textContent = `Replay stage ${snapshot.stageNumber}`;
    this.completeNext.hidden = snapshot.stageNumber >= 3;
  }
}

function formatTime(seconds) {
  const wholeSeconds = Math.floor(seconds);
  const minutes = Math.floor(wholeSeconds / 60);
  const remainder = wholeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}
