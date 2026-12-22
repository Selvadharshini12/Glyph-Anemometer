const SCREEN_IDS = ['screen-menu', 'screen-instructions', 'screen-game', 'screen-pause', 'screen-complete', 'screen-level-complete', 'screen-level2locked', 'screen-level2-gameover', 'screen-level2-victory'];
const FOCUS_TARGETS = {
  menu: 'start-button',
  instructions: 'instructions-back',
  playing: 'pause-button',
  level2: 'pause-button',
  paused: 'resume-button',
  level2paused: 'resume-button',
  complete: 'complete-replay',
  levelComplete: 'next-level-button',
  level2locked: 'level2locked-replay',
  level2gameover: 'level2-gameover-restart',
  level2victory: 'level2-victory-replay',
};

export class HUD {
  constructor(documentRef) {
    this.document = documentRef;
    this.screens = Object.fromEntries(SCREEN_IDS.map((id) => [id, documentRef.getElementById(id)]));
    this.target = documentRef.getElementById('target-speed');
    this.timer = documentRef.getElementById('timer-value');
    this.selected = documentRef.getElementById('selected-tower');
    this.angle = documentRef.getElementById('rotor-angle');
    this.progressLabel = documentRef.getElementById('progress-label');
    this.progressFill = documentRef.getElementById('progress-fill');
    this.progressMeter = documentRef.getElementById('progress-meter');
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
    this.canvas = documentRef.getElementById('game-canvas');
    this.footerAnemometers = documentRef.querySelector('.footer span:nth-child(2)');
    this.windPanel = documentRef.getElementById('level2-wind-panel');
    this.windDirection = documentRef.getElementById('wind-direction');
    this.windIntensity = documentRef.getElementById('wind-intensity');
    this.windWarning = documentRef.getElementById('wind-warning');
    this.stabilityValue = documentRef.getElementById('crystal-stability');
    this.stabilityFill = documentRef.getElementById('crystal-stability-fill');
    this.stabilityMeter = documentRef.getElementById('stability-meter');
    this.stabilityWarning = documentRef.getElementById('crystal-warning');
    this.stabilityReadout = documentRef.getElementById('stability-readout');
    this.progressReadout = documentRef.querySelector('.progress-readout');
    this.screenTransition = 0;
    this.lastStageKey = '';
    this.hasShownScreen = false;
  }

  showScreen(state) {
    const shouldMoveFocus = this.hasShownScreen;
    this.hasShownScreen = true;
    const visible = {
      menu: ['screen-menu'],
      instructions: ['screen-instructions'],
      playing: ['screen-game'],
      level2: ['screen-game'],
      paused: ['screen-game', 'screen-pause'],
      level2paused: ['screen-game', 'screen-pause'],
      complete: ['screen-complete'],
      levelComplete: ['screen-level-complete'],
      level2locked: ['screen-level2locked'],
      level2gameover: ['screen-level2-gameover'],
      level2victory: ['screen-level2-victory'],
    }[state] || ['screen-menu'];

    for (const [id, element] of Object.entries(this.screens)) {
      element.hidden = !visible.includes(id);
      element.classList.remove('screen-entering');
    }
    if (shouldMoveFocus) {
      const focusTarget = this.document.getElementById(FOCUS_TARGETS[state] || 'start-button');
      if (focusTarget) focusTarget.focus();
    }
    const transition = ++this.screenTransition;
    requestAnimationFrame(() => {
      if (transition !== this.screenTransition) return;
      for (const id of visible) this.screens[id].classList.add('screen-entering');
    });
  }

  update(snapshot) {
    this.screens['screen-game'].classList.toggle('is-level-two', snapshot.level === 2);
    const stageKey = `${snapshot.level}:${snapshot.stageNumber}:${snapshot.stageTitle}`;
    if (stageKey !== this.lastStageKey) {
      this.lastStageKey = stageKey;
      this.stageTitle.classList.remove('stage-title-enter');
      void this.stageTitle.offsetWidth;
      this.stageTitle.classList.add('stage-title-enter');
    }
    this.target.textContent = String(snapshot.targetSpeed);
    this.timer.textContent = formatTime(snapshot.elapsed);
    this.selected.textContent = snapshot.selectedName.toUpperCase();
    this.angle.textContent = `${String(snapshot.selectedAngle).padStart(3, '0')}°`;
    this.progressLabel.textContent = `${snapshot.inTune} / ${snapshot.total} IN TUNE`;
    this.progressFill.style.width = `${(snapshot.inTune / snapshot.total) * 100}%`;
    this.progressMeter.setAttribute('aria-valuenow', String(snapshot.inTune));
    this.progressMeter.setAttribute('aria-valuemax', String(snapshot.total));
    this.progressMeter.setAttribute('aria-valuetext', `${snapshot.inTune} of ${snapshot.total} tower gauges aligned`);
    this.message.textContent = snapshot.message;
    const towerSummary = snapshot.towerReadings
      .map((tower) => `${tower.name}: ${tower.speed} knots, rotor ${tower.angle} degrees${tower.selected ? ', selected' : ''}`)
      .join('; ');
    const windSummary = snapshot.level === 2
      ? ` Wind ${snapshot.windDirection}, intensity ${snapshot.windIntensity}, ${snapshot.windPhase}. Crystal stability ${snapshot.crystalStability} percent.`
      : '';
    this.canvas.setAttribute(
      'aria-label',
      `Level ${snapshot.level} desert court. Target wind speed ${snapshot.targetSpeed} knots. ${towerSummary}.${windSummary} Use Up and Down arrows to select a tower and Left and Right arrows or the plus and minus buttons to adjust its rotor.`,
    );
    this.stageIndex.textContent = String(snapshot.stageNumber).padStart(2, '0');
    this.stageTitle.textContent = snapshot.stageTitle.toUpperCase();
    if (snapshot.level === 2) {
      this.stageIndex.textContent = 'II';
      this.stageTitle.textContent = snapshot.stageTitle.toUpperCase();
      this.stageSubtitle.textContent = 'LEVEL II · FOUNDATION';
      this.footerAnemometers.innerHTML = 'ANEMOMETERS <i>×</i> 04 <b>·</b> TARGET <strong>60 KN</strong>';
      this.windPanel.hidden = false;
      this.windDirection.textContent = snapshot.windDirection;
      this.windIntensity.textContent = `${snapshot.windIntensity} · ${snapshot.windPhase}`;
      this.windWarning.textContent = snapshot.windWarning || 'WIND WINDOW STABLE';
      this.windWarning.classList.toggle('is-warning', Boolean(snapshot.windWarning));
      this.stabilityValue.textContent = `${snapshot.crystalStability}%`;
      this.stabilityFill.style.width = `${snapshot.crystalStability}%`;
      this.stabilityMeter.setAttribute('aria-valuenow', String(snapshot.crystalStability));
      this.stabilityMeter.setAttribute('aria-valuetext', `${snapshot.crystalStability} percent`);
      this.stabilityFill.classList.toggle('is-critical', snapshot.crystalStability < 35);
      this.stabilityWarning.textContent = snapshot.crystalWarning || 'CRYSTAL CENTERED';
      this.stabilityWarning.classList.toggle('is-warning', Boolean(snapshot.crystalWarning));
      this.stabilityReadout.hidden = false;
      this.progressReadout.hidden = false;
    } else {
      this.stageIndex.textContent = String(snapshot.stageNumber).padStart(2, '0');
      this.stageTitle.textContent = snapshot.stageTitle.toUpperCase();
      this.stageSubtitle.textContent = `LEVEL I · STAGE ${snapshot.stageNumber}`;
      this.footerAnemometers.innerHTML = `ANEMOMETERS <i>×</i> 02 <b>·</b> TARGET <strong>${snapshot.targetSpeed} KN</strong>`;
      this.windPanel.hidden = true;
      this.stabilityReadout.hidden = true;
      this.progressReadout.hidden = false;
    }
    this.footerTarget.textContent = `${snapshot.targetSpeed} KN`;
    if (snapshot.level === 2) {
      this.menuStage.textContent = 'LEVEL II';
    } else {
      this.menuStage.textContent = `STAGE ${String(snapshot.stageNumber).padStart(2, '0')}`;
    }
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
