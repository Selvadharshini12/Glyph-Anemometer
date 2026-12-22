import { LEVEL_ONE_STAGES, LEVEL_TWO_FOUNDATION, windSpeedForAngle, wrapAngle } from './levels.js';
import { drawTower } from './anemometer.js';
import { drawDesert, drawSandErosion } from './effects.js';
import { drawWind, createWindState, updateWindState, getEffectiveWindSpeed } from './wind.js';
import { createCrystalState, updateCrystalState, drawCrystalBeam, drawCrystal } from './crystal.js';

const SCENE_WIDTH = 1000;
const SCENE_HEIGHT = 620;
const ROTOR_STEP = 5;
const ALIGN_DELAY = .65;
const CRITICAL_CRYSTAL_STABILITY = 25;
const MIN_VICTORY_STABILITY = 70;
const VICTORY_HOLD = 1.2;

export class Game {
  constructor(canvas, onStateChange, onUpdate, onSound = () => {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    if (!this.ctx) throw new Error('Canvas 2D rendering is not available in this browser.');

    this.onStateChange = onStateChange;
    this.onUpdate = onUpdate;
    this.onSound = onSound;
    this.motionPreference = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    this.reducedMotion = Boolean(this.motionPreference && this.motionPreference.matches);
    if (this.motionPreference) {
      const updateMotionPreference = (event) => {
        this.reducedMotion = event.matches;
      };
      if (this.motionPreference.addEventListener) {
        this.motionPreference.addEventListener('change', updateMotionPreference);
      } else if (this.motionPreference.addListener) {
        this.motionPreference.addListener(updateMotionPreference);
      }
    }
    this.state = 'menu';
    this.towers = [];
    this.selectedIndex = 0;
    this.elapsed = 0;
    this.sceneTime = 0;
    this.alignedTime = 0;
    this.message = 'Select a tower and tune its rotor to the target.';
    this.feedbackRemaining = 0;
    this.sceneScale = 1;
    this.sceneOffsetX = 0;
    this.sceneOffsetY = 0;
    this.stageIndex = 0;
    this.level = 1;
    this.levelTwoUnlocked = false;
    this.visualEffectsEnabled = true;
    this.victoryTime = 0;
    this.windState = createWindState();
    this.crystal = createCrystalState();
    this.tuneStates = [];
    this.crystalWasCritical = false;
    this.snapshot = null;
    this.resizeObserver = new ResizeObserver(() => this.resizeCanvas());
    this.resizeObserver.observe(canvas);
    this.resizeCanvas();
    this.resetStage();
    this.onStateChange(this.state);
    this.publish();
  }

  resizeCanvas() {
    const bounds = this.canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(bounds.width * pixelRatio);
    const height = Math.round(bounds.height * pixelRatio);
    if (this.canvas.width !== width || this.canvas.height !== height || !this.backdropGradient) {
      if (this.canvas.width !== width) this.canvas.width = width;
      if (this.canvas.height !== height) this.canvas.height = height;
      this.backdropGradient = this.ctx.createLinearGradient(0, 0, 0, height);
      this.backdropGradient.addColorStop(0, '#d9af71');
      this.backdropGradient.addColorStop(1, '#a66f3d');
    }
    this.sceneScale = Math.min(this.canvas.width / SCENE_WIDTH, this.canvas.height / SCENE_HEIGHT);
    this.sceneOffsetX = (this.canvas.width - SCENE_WIDTH * this.sceneScale) / 2;
    this.sceneOffsetY = (this.canvas.height - SCENE_HEIGHT * this.sceneScale) / 2;
  }

  resetStage() {
    this.level = 1;
    this.stage = LEVEL_ONE_STAGES[this.stageIndex];
    this.towers = this.stage.towers.map((tower) => ({ ...tower, visualAngle: tower.angle }));
    this.selectedIndex = 0;
    this.elapsed = 0;
    this.alignedTime = 0;
    this.victoryTime = 0;
    this.feedbackRemaining = 0;
    this.message = 'Select a tower and tune its rotor to the target.';
    this.updateTowerReadings();
    this.resetSoundTracking();
    this.publish();
  }

  resetLevelTwo() {
    this.level = 2;
    this.stage = LEVEL_TWO_FOUNDATION;
    this.windState = createWindState();
    this.crystal = createCrystalState();
    this.towers = LEVEL_TWO_FOUNDATION.towers.map((tower) => ({ ...tower, visualAngle: tower.angle }));
    this.selectedIndex = 0;
    this.elapsed = 0;
    this.alignedTime = 0;
    this.victoryTime = 0;
    this.feedbackRemaining = 0;
    this.message = 'Select a tower with ↑ / ↓ or click. Use ← / → to adjust its rotor.';
    this.updateTowerReadings();
    this.resetSoundTracking();
    this.publish();
  }

  start() {
    if (this.state !== 'menu' && this.state !== 'instructions') return;
    this.resetSession();
    this.setState('playing');
  }

  resetSession() {
    this.stageIndex = 0;
    this.levelTwoUnlocked = false;
    this.windState = createWindState();
    this.crystal = createCrystalState();
    this.victoryTime = 0;
    this.resetStage();
  }

  replayStage() {
    if (!['complete', 'levelComplete', 'level2locked'].includes(this.state)) return;
    if (this.level === 2) {
      this.resetLevelTwo();
      this.setState('level2');
    } else {
      this.resetStage();
      this.setState('playing');
    }
  }

  restart() {
    if (!['playing', 'paused', 'level2', 'level2paused', 'level2gameover', 'level2victory'].includes(this.state)) return;
    if (this.level === 2) {
      this.resetLevelTwo();
      this.setState('level2');
    } else {
      this.resetStage();
      this.setState('playing');
    }
  }

  nextStage() {
    if (this.state !== 'complete' || this.stageIndex >= LEVEL_ONE_STAGES.length - 1) return;
    this.stageIndex += 1;
    this.resetStage();
    this.setState('playing');
  }

  showNextLevel() {
    if (this.state !== 'levelComplete'
      || !this.levelTwoUnlocked
      || this.stageIndex !== LEVEL_ONE_STAGES.length - 1) return;
    this.resetLevelTwo();
    this.setState('level2');
  }

  goToMenu() {
    if (this.state === 'menu') return;
    this.resetSession();
    this.setState('menu');
  }

  showInstructions() {
    if (this.state !== 'menu') return;
    this.setState('instructions');
  }

  pause() {
    if (this.state === 'playing') this.setState('paused');
    if (this.state === 'level2') this.setState('level2paused');
  }

  resume() {
    if (this.state === 'paused') this.setState('playing');
    if (this.state === 'level2paused') this.setState('level2');
  }

  setVisualEffectsEnabled(enabled) {
    const nextValue = Boolean(enabled);
    if (this.visualEffectsEnabled === nextValue) return;
    this.visualEffectsEnabled = nextValue;
    if (!this.visualEffectsEnabled) {
      for (const tower of this.towers) tower.visualAngle = tower.angle;
    }
    this.draw();
  }

  setState(state) {
    if (state === this.state) return;
    if (state === 'level2victory') this.onSound('victory');
    if (state === 'level2gameover') this.onSound('gameover');
    this.state = state;
    this.onStateChange(state);
    this.publish();
  }

  select(index) {
    this.selectedIndex = (index + this.towers.length) % this.towers.length;
    this.message = `Adjust ${this.selectedTower.name} until its gauge reaches ${this.stage.targetSpeed} knots.`;
    this.feedbackRemaining = 1.2;
    this.publish();
  }

  selectNext(direction) {
    this.select(this.selectedIndex + direction);
  }

  rotate(direction) {
    if (this.state !== 'playing' && this.state !== 'level2') return;
    const tower = this.selectedTower;
    tower.angle = wrapAngle(tower.angle + ROTOR_STEP * direction);
    tower.reading = this.level === 2
      ? getEffectiveWindSpeed(tower, this.stage.targetSpeed, this.windState)
      : windSpeedForAngle(tower.angle, this.stage.targetSpeed);
    this.onSound('rotor');
    const readingStatus = this.isTowerInTune(tower)
      ? `Target reached; ${this.inTuneCount} of ${this.towers.length} gauges are in tune.`
      : `Target: ${this.stage.targetSpeed} knots.`;
    this.message = `${tower.name} · rotor ${String(tower.angle).padStart(3, '0')}° · ${tower.reading} knots. ${readingStatus}`;
    this.feedbackRemaining = 1.2;
    this.alignedTime = 0;
    this.publish();
  }

  selectAtCanvasPoint(clientX, clientY) {
    if (this.state !== 'playing' && this.state !== 'level2') return;
    const bounds = this.canvas.getBoundingClientRect();
    const pixelRatio = this.canvas.width / bounds.width;
    const sceneX = ((clientX - bounds.left) * pixelRatio - this.sceneOffsetX) / this.sceneScale;
    const sceneY = ((clientY - bounds.top) * pixelRatio - this.sceneOffsetY) / this.sceneScale;
    if (sceneY < 190 || sceneY > 475) return;
    const nearest = this.towers.reduce((choice, tower, index) => {
      return Math.abs(sceneX - tower.x) < Math.abs(sceneX - this.towers[choice].x) ? index : choice;
    }, 0);
    if (Math.abs(sceneX - this.towers[nearest].x) < 120) this.select(nearest);
  }

  frame(deltaSeconds) {
    const delta = Math.min(deltaSeconds, .05);
    if (this.visualEffectsEnabled && !this.reducedMotion) this.sceneTime += delta;
    this.animateRotors(delta);
    if (this.state === 'playing' || this.state === 'level2') {
      this.elapsed += delta;
      const keepActionFeedback = this.feedbackRemaining > 0;
      this.feedbackRemaining = Math.max(0, this.feedbackRemaining - delta);
      if (this.level === 2) {
        updateWindState(this.windState, delta);
        this.updateTowerReadings();
        updateCrystalState(this.crystal, this.towers, this.windState, delta);
        if (this.crystal.stability <= CRITICAL_CRYSTAL_STABILITY) {
          this.message = 'The crystal has lost its balance.';
          this.setState('level2gameover');
        } else if (this.inTuneCount === this.towers.length && this.crystal.stability >= MIN_VICTORY_STABILITY) {
          this.victoryTime += delta;
          this.message = 'All four gauges align. Hold the crystal steady…';
          if (this.victoryTime >= VICTORY_HOLD) {
            this.message = 'The four winds are in harmony.';
            this.setState('level2victory');
          }

        } else {
          this.victoryTime = 0;
        }
        if (this.state === 'level2') {
          if (this.crystal.warning) {
            this.message = this.crystal.warning;
          } else if (this.windState.warning) {
            this.message = this.windState.warning;
          } else if (!keepActionFeedback) {
            this.message = `${this.inTuneCount} of ${this.towers.length} gauges aligned. Keep the crystal above ${MIN_VICTORY_STABILITY}% stability.`;
          }
        }
      } else if (this.level === 1) {
        if (this.isSolved()) {
          this.alignedTime += delta;
          if (!keepActionFeedback) this.message = 'Both gauges are aligned. Hold the harmony…';
          if (this.alignedTime >= ALIGN_DELAY) {
            const finalStage = this.stage.stage === LEVEL_ONE_STAGES.length;
            if (finalStage) this.levelTwoUnlocked = true;
            this.setState(finalStage ? 'levelComplete' : 'complete');
            this.message = 'The court is in harmony.';
          }
        } else {
          this.alignedTime = 0;
          if (!keepActionFeedback) {
            this.message = this.inTuneCount
              ? `One instrument is in tune. Bring the other to ${this.stage.targetSpeed} knots.`
              : 'Select a tower and tune its rotor to the target.';
          }
        }
      }
    }
    if (this.state === 'playing' || this.state === 'level2') this.updateSoundTransitions();
    this.draw();
    this.publish();
  }

  animateRotors(delta) {
    if (this.reducedMotion || !this.visualEffectsEnabled) {
      for (const tower of this.towers) tower.visualAngle = tower.angle;
      return;
    }
    const blend = 1 - Math.exp(-14 * delta);
    for (const tower of this.towers) {
      const difference = ((tower.angle - tower.visualAngle + 540) % 360) - 180;
      tower.visualAngle = wrapAngle(tower.visualAngle + difference * blend);
    }
  }

  resetSoundTracking() {
    this.tuneStates.length = this.towers.length;
    for (let index = 0; index < this.towers.length; index++) {
      this.tuneStates[index] = this.isTowerInTune(this.towers[index]);
    }
    this.crystalWasCritical = this.level === 2 && this.crystal.stability < 35;
  }

  updateSoundTransitions() {
    let newlyAligned = false;
    for (let index = 0; index < this.towers.length; index++) {
      const aligned = this.isTowerInTune(this.towers[index]);
      if (aligned && !this.tuneStates[index]) newlyAligned = true;
      this.tuneStates[index] = aligned;
    }
    if (newlyAligned) this.onSound('target');

    const crystalIsCritical = this.level === 2 && this.crystal.stability < 35;
    if (crystalIsCritical && !this.crystalWasCritical) this.onSound('warning');
    this.crystalWasCritical = crystalIsCritical;
  }

  updateTowerReadings() {
    for (const tower of this.towers) {
      tower.reading = this.level === 2
        ? getEffectiveWindSpeed(tower, this.stage.targetSpeed, this.windState)
        : windSpeedForAngle(tower.angle, this.stage.targetSpeed);
    }
  }

  isTowerInTune(tower) {
    return tower.reading === this.stage.targetSpeed;
  }

  draw() {
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.fillStyle = this.backdropGradient;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(this.sceneScale, 0, 0, this.sceneScale, this.sceneOffsetX, this.sceneOffsetY);
    drawDesert(ctx, this.sceneTime, this.visualEffectsEnabled);
    if (this.level === 2) {
      if (this.visualEffectsEnabled) {
        drawWind(ctx, this.sceneTime, this.towers, this.stage.targetSpeed, this.windState);
        drawSandErosion(ctx, this.sceneTime, this.towers, this.windState);
      }
      drawCrystalBeam(ctx, this.crystal, this.sceneTime, this.visualEffectsEnabled);
    } else if (this.visualEffectsEnabled) {
      drawWind(ctx, this.sceneTime, this.towers, this.stage.targetSpeed);
    }
    for (let index = 0; index < this.towers.length; index++) {
      drawTower(ctx, this.towers[index], index, index === this.selectedIndex, this.sceneTime, this.stage.targetSpeed, this.level === 2 ? this.windState : null);
    }
    if (this.level === 2) {
      drawCrystal(ctx, this.crystal, this.sceneTime, this.visualEffectsEnabled);
    }
    this.drawCourtLine(ctx);
  }

  drawCourtLine(ctx) {
    ctx.save();
    ctx.strokeStyle = 'rgba(241, 202, 140, .3)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 8]);
    ctx.beginPath();
    if (this.level === 2) {
      ctx.moveTo(170, 459);
      ctx.lineTo(830, 459);
    } else {
      ctx.moveTo(350, 459);
      ctx.lineTo(650, 459);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(247, 215, 164, .6)';
    ctx.beginPath();
    ctx.arc(500, 459, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  publish() {
    if (!this.onUpdate || !this.towers.length) return;
    if (!this.snapshot || this.snapshot.towerReadings.length !== this.towers.length) {
      this.snapshot = { towerReadings: this.towers.map(() => ({})) };
    }
    const snapshot = this.snapshot;
    snapshot.targetSpeed = this.stage.targetSpeed;
    snapshot.elapsed = this.elapsed;
    snapshot.selectedName = this.selectedTower.name;
    snapshot.selectedAngle = Math.round(this.selectedTower.angle);
    snapshot.inTune = this.inTuneCount;
    snapshot.total = this.towers.length;
    snapshot.message = this.message;
    snapshot.stageNumber = this.level === 2 ? 2 : this.stage.stage;
    snapshot.stageTitle = this.stage.title;
    snapshot.nextTargetSpeed = this.level === 1 && this.stageIndex < LEVEL_ONE_STAGES.length - 1
      ? LEVEL_ONE_STAGES[this.stageIndex + 1].targetSpeed
      : null;
    snapshot.level = this.level;
    snapshot.windDirection = this.level === 2 ? this.windState.direction.name : '';
    snapshot.windIntensity = this.level === 2 ? this.windState.intensity : 0;
    snapshot.windPhase = this.level === 2 ? this.windState.phase : '';
    snapshot.windWarning = this.level === 2 ? this.windState.warning : '';
    snapshot.crystalStability = this.level === 2 ? this.crystal.stability : 0;
    snapshot.crystalWarning = this.level === 2 ? this.crystal.warning : '';
    for (let index = 0; index < this.towers.length; index++) {
      const tower = this.towers[index];
      const reading = snapshot.towerReadings[index];
      reading.name = tower.name;
      reading.speed = tower.reading;
      reading.angle = Math.round(tower.angle);
      reading.selected = index === this.selectedIndex;
    }
    this.onUpdate(snapshot);
  }

  get selectedTower() {
    return this.towers[this.selectedIndex];
  }

  get inTuneCount() {
    let count = 0;
    for (const tower of this.towers) {
      if (this.isTowerInTune(tower)) count++;
    }
    return count;
  }

  isSolved() {
    return this.inTuneCount === this.towers.length;
  }
}
