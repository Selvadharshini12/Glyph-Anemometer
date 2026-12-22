import { Game } from './game.js';
import { HUD } from './hud.js';
import { connectControls } from './controls.js';
import { SoundEffects } from './sound.js';
import { loadPreferences, savePreferences } from './preferences.js';

const canvas = document.getElementById('game-canvas');
const hud = new HUD(document);
const savedPreferences = loadPreferences(window);
const sound = new SoundEffects(document);
sound.setEnabled(Boolean(sound.AudioContext) && savedPreferences.sound);
const game = new Game(
  canvas,
  (state) => hud.showScreen(state),
  (snapshot) => hud.update(snapshot),
  (effect) => sound.play(effect),
);
game.setVisualEffectsEnabled(savedPreferences.visualEffects);

const settingsSound = document.getElementById('settings-sound');
const settingsVisualEffects = document.getElementById('settings-visual-effects');
const settingsStorageStatus = document.getElementById('settings-storage-status');
settingsSound.checked = sound.enabled;
settingsSound.disabled = !sound.AudioContext;
settingsVisualEffects.checked = game.visualEffectsEnabled;
if (!savedPreferences.storageAvailable) {
  settingsStorageStatus.textContent = 'Local storage is unavailable. Preferences apply for this session only.';
}

function persistPreferences() {
  const stored = savePreferences(window, {
    sound: sound.enabled,
    visualEffects: game.visualEffectsEnabled,
  });
  settingsStorageStatus.textContent = stored
    ? 'Preferences are saved on this device.'
    : 'Local storage is unavailable. Preferences apply for this session only.';
}

connectControls(game, document, canvas, sound, hud, persistPreferences);

let previousTime = 0;
function animate(timestamp) {
  const deltaSeconds = previousTime ? (timestamp - previousTime) / 1000 : 0;
  previousTime = timestamp;
  game.frame(deltaSeconds);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
