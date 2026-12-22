const SCREEN_IDS = ['screen-menu', 'screen-settings', 'screen-instructions', 'screen-game', 'screen-pause', 'screen-complete', 'screen-level-complete', 'screen-level2locked', 'screen-level2-gameover', 'screen-level2-victory'];
const FOCUS_TARGETS = {
  menu: 'start-button',
  settings: 'settings-sound',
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
    this.announcer = documentRef.getElementById('game-announcer');
    this.stageIndex = documentRef.querySelector('.stage-index');
    this.stageTitle = documentRef.querySelector('.stage-label b');
    this.stageSubtitle = documentRef.querySelector('.stage-label small');
    this.footerTarget = documentRef.querySelector('.footer strong');
    this.completeEyebrow = documentRef.querySelector('.completion-card .eyebrow');
    this.completeCopy = documentRef.querySelector('.completion-card .screen-copy');
    this.completeTitleLead = documentRef.getElementById('complete-title-lead');
    this.completeTitleAccent = documentRef.getElementById('complete-title-accent');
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
    this.lastStageLevel = -1;
    this.lastStageNumber = -1;
    this.lastStageTitle = '';
    this.hasShownScreen = false;
    this.lastElapsedSecond = -1;
    this.lastCanvasDescriptionTime = -Infinity;
    this.lastDescriptionLevel = -1;
    this.lastDescriptionStage = -1;
    this.lastDescriptionTarget = -1;
    this.lastDescriptionTower = '';
    this.lastDescriptionAngle = -1;
    this.lastFooterMarkup = '';
    this.lastCompletionCopy = '';
    this.currentState = null;
    this.lastAnnouncedStageKey = '';
    this.lastTerminalAnnouncement = '';
    this.lastSelectedTower = '';
    this.lastSelectedAngle = -1;
    this.lastGaugeStates = new Map();
    this.lastGaugeAnnouncementTime = -Infinity;
    this.lastGameplayElapsed = 0;
    this.lastWindWarning = '';
    this.crystalWarningTier = 0;
  }

  showScreen(state) {
    this.currentState = state;
    if (state === 'menu' || state === 'instructions') {
      this.lastAnnouncedStageKey = '';
      this.lastTerminalAnnouncement = '';
      updateText(this.announcer, '');
    }
    const shouldMoveFocus = this.hasShownScreen;
    this.hasShownScreen = true;
    const visible = {
      menu: ['screen-menu'],
      settings: ['screen-settings'],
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
    const gameScreen = this.screens['screen-game'];
    const isLevelTwo = snapshot.level === 2;
    if (gameScreen.classList.contains('is-level-two') !== isLevelTwo) {
      gameScreen.classList.toggle('is-level-two', isLevelTwo);
    }
    const stageChanged = snapshot.level !== this.lastStageLevel
      || snapshot.stageNumber !== this.lastStageNumber
      || snapshot.stageTitle !== this.lastStageTitle;
    if (stageChanged) {
      this.lastStageLevel = snapshot.level;
      this.lastStageNumber = snapshot.stageNumber;
      this.lastStageTitle = snapshot.stageTitle;
      this.stageTitle.classList.remove('stage-title-enter');
      void this.stageTitle.offsetWidth;
      this.stageTitle.classList.add('stage-title-enter');
    }
    updateText(this.target, snapshot.targetSpeed);
    const elapsedSecond = Math.floor(snapshot.elapsed);
    if (elapsedSecond !== this.lastElapsedSecond) {
      this.lastElapsedSecond = elapsedSecond;
      updateText(this.timer, formatTime(snapshot.elapsed));
    }
    updateText(this.selected, snapshot.selectedName.toUpperCase());
    updateText(this.angle, `${String(snapshot.selectedAngle).padStart(3, '0')}°`);
    updateText(this.progressLabel, `${snapshot.inTune} / ${snapshot.total} IN TUNE`);
    updateStyle(this.progressFill, 'width', `${(snapshot.inTune / snapshot.total) * 100}%`);
    updateAttribute(this.progressMeter, 'aria-valuenow', snapshot.inTune);
    updateAttribute(this.progressMeter, 'aria-valuemax', snapshot.total);
    updateAttribute(this.progressMeter, 'aria-valuetext', `${snapshot.inTune} of ${snapshot.total} tower gauges aligned`);
    updateText(this.message, snapshot.message);
    toggleClass(this.message, 'is-success', snapshot.inTune === snapshot.total);
    toggleClass(this.message, 'is-warning', Boolean(snapshot.windWarning || snapshot.crystalWarning));
    toggleClass(this.message, 'is-critical', snapshot.level === 2 && snapshot.crystalStability <= 35);
    toggleClass(this.windWarning, 'is-danger', snapshot.windPhase === 'GUST');
    toggleClass(this.stabilityWarning, 'is-critical', snapshot.level === 2 && snapshot.crystalStability <= 35);
    this.updateCanvasDescription(snapshot);
    const footerMarkup = isLevelTwo
      ? 'ANEMOMETERS <i>×</i> 04 <b>·</b> TARGET <strong>60 KN</strong>'
      : `ANEMOMETERS <i>×</i> 02 <b>·</b> TARGET <strong>${snapshot.targetSpeed} KN</strong>`;
    if (footerMarkup !== this.lastFooterMarkup) {
      this.lastFooterMarkup = footerMarkup;
      this.footerAnemometers.innerHTML = footerMarkup;
    }
    updateText(this.stageIndex, isLevelTwo ? 'II' : String(snapshot.stageNumber).padStart(2, '0'));
    updateText(this.stageTitle, snapshot.stageTitle.toUpperCase());
    if (isLevelTwo) {
      updateText(this.stageSubtitle, 'LEVEL II · FOUNDATION');
      updateHidden(this.windPanel, false);
      updateText(this.windDirection, snapshot.windDirection);
      updateText(this.windIntensity, `${snapshot.windIntensity} · ${snapshot.windPhase}`);
      updateText(this.windWarning, snapshot.windWarning || 'WIND WINDOW STABLE');
      toggleClass(this.windWarning, 'is-warning', Boolean(snapshot.windWarning));
      updateText(this.stabilityValue, `${snapshot.crystalStability}%`);
      updateStyle(this.stabilityFill, 'width', `${snapshot.crystalStability}%`);
      updateAttribute(this.stabilityMeter, 'aria-valuenow', snapshot.crystalStability);
      updateAttribute(this.stabilityMeter, 'aria-valuetext', `${snapshot.crystalStability} percent`);
      toggleClass(this.stabilityFill, 'is-critical', snapshot.crystalStability < 35);
      updateText(this.stabilityWarning, snapshot.crystalWarning || 'CRYSTAL CENTERED');
      toggleClass(this.stabilityWarning, 'is-warning', Boolean(snapshot.crystalWarning));
      updateHidden(this.stabilityReadout, false);
      updateHidden(this.progressReadout, false);
    } else {
      updateText(this.stageSubtitle, `LEVEL I · STAGE ${snapshot.stageNumber}`);
      updateHidden(this.windPanel, true);
      updateHidden(this.stabilityReadout, true);
      updateHidden(this.progressReadout, false);
    }
    updateText(this.footerTarget, `${snapshot.targetSpeed} KN`);
    updateText(this.menuStage, isLevelTwo ? 'LEVEL II' : `STAGE ${String(snapshot.stageNumber).padStart(2, '0')}`);
    if (!isLevelTwo) {
      updateText(this.completeEyebrow.lastChild, ` LEVEL I · STAGE ${snapshot.stageNumber} COMPLETE`);
      updateText(this.completeTitleLead, `Stage ${snapshot.stageNumber}`);
      updateText(this.completeTitleAccent, 'complete.');
      const nextStageCopy = snapshot.nextTargetSpeed
        ? `<br>Next: Stage ${snapshot.stageNumber + 1} — target ${snapshot.nextTargetSpeed} knots.`
        : '';
      const completionCopy = `Both tower gauges held at <b>${snapshot.targetSpeed} knots</b>.<br>Stage ${snapshot.stageNumber} is complete.${nextStageCopy}`;
      if (completionCopy !== this.lastCompletionCopy) {
        this.lastCompletionCopy = completionCopy;
        this.completeCopy.innerHTML = completionCopy;
      }
      updateText(this.completeReplay, `Replay Stage ${snapshot.stageNumber}`);
      if (snapshot.nextTargetSpeed) {
        updateText(this.completeNext, `Continue to Stage ${snapshot.stageNumber + 1}`);
      }
      updateHidden(this.completeNext, snapshot.stageNumber >= 3);
    }
    this.announceFeedback(snapshot);
  }

  announceFeedback(snapshot) {
    const messages = [];
    const state = this.currentState;
    const activeGameplay = (state === 'playing' && snapshot.level === 1)
      || (state === 'level2' && snapshot.level === 2);

    if (activeGameplay) {
      this.lastTerminalAnnouncement = '';
      const stageKey = `${snapshot.level}:${snapshot.stageNumber}`;
      if (stageKey !== this.lastAnnouncedStageKey) {
        this.lastAnnouncedStageKey = stageKey;
        messages.push(snapshot.level === 1
          ? `Stage ${snapshot.stageNumber} begins. Match both gauges to ${snapshot.targetSpeed} knots.`
          : `Level 2 begins. Match all four gauges to ${snapshot.targetSpeed} knots and keep the crystal balanced.`);
        this.lastSelectedTower = snapshot.selectedName;
        this.lastSelectedAngle = snapshot.selectedAngle;
        this.lastGaugeStates = new Map(snapshot.towerReadings.map((tower) => [
          tower.name,
          tower.speed === snapshot.targetSpeed,
        ]));
        this.lastGaugeAnnouncementTime = -Infinity;
        this.lastGameplayElapsed = snapshot.elapsed;
        this.lastWindWarning = '';
        this.crystalWarningTier = 0;
      } else if (snapshot.elapsed === 0 && this.lastGameplayElapsed > 0) {
        messages.push(snapshot.level === 1
          ? `Stage ${snapshot.stageNumber} restarted. Match both gauges to ${snapshot.targetSpeed} knots.`
          : `Level 2 restarted. Match all four gauges to ${snapshot.targetSpeed} knots and protect the crystal.`);
        this.resetFeedbackBaseline(snapshot);
      } else {
        const selectedTower = snapshot.towerReadings.find((tower) => tower.selected);
        const rotorChanged = selectedTower
          && selectedTower.name === this.lastSelectedTower
          && selectedTower.angle !== this.lastSelectedAngle;
        const selectionChanged = selectedTower && selectedTower.name !== this.lastSelectedTower;
        const newlyAligned = [];
        for (const tower of snapshot.towerReadings) {
          const aligned = tower.speed === snapshot.targetSpeed;
          if (aligned && !this.lastGaugeStates.get(tower.name)) newlyAligned.push(tower);
          this.lastGaugeStates.set(tower.name, aligned);
        }

        if (rotorChanged && selectedTower) {
          const selectedAligned = selectedTower.speed === snapshot.targetSpeed;
          messages.push(selectedAligned
            ? `${selectedTower.name} reached ${snapshot.targetSpeed} knots at ${selectedTower.angle} degrees. ${snapshot.inTune} of ${snapshot.total} gauges are in tune.`
            : `${selectedTower.name} rotor is at ${selectedTower.angle} degrees: ${selectedTower.speed} knots, target ${snapshot.targetSpeed}.`);
          if (selectedAligned) this.lastGaugeAnnouncementTime = snapshot.elapsed;
        }

        for (const tower of newlyAligned) {
          if (rotorChanged && tower.name === selectedTower.name) continue;
          if (snapshot.elapsed - this.lastGaugeAnnouncementTime < 1.5) continue;
          messages.push(`${tower.name} reached ${snapshot.targetSpeed} knots. ${snapshot.inTune} of ${snapshot.total} gauges are in tune.`);
          this.lastGaugeAnnouncementTime = snapshot.elapsed;
        }

        if (selectionChanged && !rotorChanged && newlyAligned.length === 0 && selectedTower) {
          messages.push(`Selected ${selectedTower.name}. Reading ${selectedTower.speed} knots; target ${snapshot.targetSpeed}.`);
        }
        if (selectedTower) {
          this.lastSelectedTower = selectedTower.name;
          this.lastSelectedAngle = selectedTower.angle;
        }
        this.lastGameplayElapsed = snapshot.elapsed;
      }

      if (snapshot.level === 2) this.announceLevelTwoWarnings(snapshot, messages);
    } else if (['complete', 'levelComplete', 'level2victory', 'level2gameover'].includes(state)) {
      if (state !== this.lastTerminalAnnouncement) {
        if (state === 'complete') {
          messages.push(snapshot.nextTargetSpeed
            ? `Stage ${snapshot.stageNumber} complete. Both gauges held at ${snapshot.targetSpeed} knots. Continue to Stage ${snapshot.stageNumber + 1}, target ${snapshot.nextTargetSpeed} knots, or replay this stage.`
            : `Stage ${snapshot.stageNumber} complete. Both gauges held at ${snapshot.targetSpeed} knots.`);
        } else if (state === 'levelComplete') {
          messages.push('All three Level 1 stages complete. Level 2 is unlocked. Choose Next Level to enter the four-tower court.');
        } else if (state === 'level2victory') {
          messages.push('Level 2 victory. All four gauges are aligned and the crystal is stable.');
        } else {
          messages.push(`Game Over. Crystal stability is ${snapshot.crystalStability} percent. Restart the court or return to the Main Menu.`);
        }
        this.lastTerminalAnnouncement = state;
      }
    } else {
      this.lastTerminalAnnouncement = '';
    }

    if (messages.length) updateText(this.announcer, messages.join(' '));
  }

  announceLevelTwoWarnings(snapshot, messages) {
    if (snapshot.windWarning && snapshot.windWarning !== this.lastWindWarning) {
      messages.push(snapshot.windPhase === 'WARNING'
        ? `Strong gust approaching from ${snapshot.windDirection}. Watch the crystal and prepare to counter-tune the rotors.`
        : `Eroding gust active from ${snapshot.windDirection}. Keep the crystal centered and counter-tune as needed.`);
    }
    this.lastWindWarning = snapshot.windWarning;

    const warningTier = snapshot.crystalStability <= 35
      ? 3
      : snapshot.crystalWarning.includes('UNSTABLE')
        ? 2
        : snapshot.crystalWarning ? 1 : 0;
    if (warningTier > this.crystalWarningTier) {
      messages.push(warningTier === 3
        ? `Critical crystal stability. Rebalance immediately; stability is ${snapshot.crystalStability} percent.`
        : warningTier === 2
          ? `Crystal unstable. Rebalance now; stability is ${snapshot.crystalStability} percent.`
          : `Crystal drifting. Counter-tilt the beam; stability is ${snapshot.crystalStability} percent.`);
      this.crystalWarningTier = warningTier;
    } else if (snapshot.crystalStability >= 80) {
      this.crystalWarningTier = 0;
    }
  }

  resetFeedbackBaseline(snapshot) {
    this.lastSelectedTower = snapshot.selectedName;
    this.lastSelectedAngle = snapshot.selectedAngle;
    this.lastGaugeStates = new Map(snapshot.towerReadings.map((tower) => [
      tower.name,
      tower.speed === snapshot.targetSpeed,
    ]));
    this.lastGaugeAnnouncementTime = -Infinity;
    this.lastGameplayElapsed = 0;
    this.lastWindWarning = '';
    this.crystalWarningTier = 0;
  }

  updateCanvasDescription(snapshot) {
    let selectedTower = null;
    for (const tower of snapshot.towerReadings) {
      if (tower.selected) {
        selectedTower = tower;
        break;
      }
    }
    const selectedName = selectedTower ? selectedTower.name : '';
    const selectedAngle = selectedTower ? selectedTower.angle : -1;
    const selectionChanged = snapshot.level !== this.lastDescriptionLevel
      || snapshot.stageNumber !== this.lastDescriptionStage
      || snapshot.targetSpeed !== this.lastDescriptionTarget
      || selectedName !== this.lastDescriptionTower
      || selectedAngle !== this.lastDescriptionAngle;
    if (!selectionChanged
      && snapshot.elapsed >= this.lastCanvasDescriptionTime
      && snapshot.elapsed - this.lastCanvasDescriptionTime < 1) return;

    this.lastDescriptionLevel = snapshot.level;
    this.lastDescriptionStage = snapshot.stageNumber;
    this.lastDescriptionTarget = snapshot.targetSpeed;
    this.lastDescriptionTower = selectedName;
    this.lastDescriptionAngle = selectedAngle;
    this.lastCanvasDescriptionTime = snapshot.elapsed;
    let towerSummary = '';
    for (let index = 0; index < snapshot.towerReadings.length; index++) {
      const tower = snapshot.towerReadings[index];
      if (index) towerSummary += '; ';
      towerSummary += `${tower.name}: ${tower.speed} knots, rotor ${tower.angle} degrees${tower.selected ? ', selected' : ''}`;
    }
    const windSummary = snapshot.level === 2
      ? ` Wind ${snapshot.windDirection}, intensity ${snapshot.windIntensity}, ${snapshot.windPhase}. Crystal stability ${snapshot.crystalStability} percent.`
      : '';
    updateAttribute(
      this.canvas,
      'aria-label',
      `Level ${snapshot.level} desert court. Target wind speed ${snapshot.targetSpeed} knots. ${towerSummary}.${windSummary} Use Up and Down arrows to select a tower and Left and Right arrows or the plus and minus buttons to adjust its rotor.`,
    );
  }
}

function updateText(element, value) {
  const text = String(value);
  if (element.textContent !== text) element.textContent = text;
}

function updateAttribute(element, name, value) {
  const attribute = String(value);
  if (element.getAttribute(name) !== attribute) element.setAttribute(name, attribute);
}

function updateStyle(element, property, value) {
  if (element.style[property] !== value) element.style[property] = value;
}

function toggleClass(element, name, enabled) {
  if (element.classList.contains(name) !== enabled) element.classList.toggle(name, enabled);
}

function updateHidden(element, hidden) {
  if (element.hidden !== hidden) element.hidden = hidden;
}

function formatTime(seconds) {
  const wholeSeconds = Math.floor(seconds);
  const minutes = Math.floor(wholeSeconds / 60);
  const remainder = wholeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}
