import { Game } from './game.js';
import { HUD } from './hud.js';
import { connectControls } from './controls.js';
import { SoundEffects } from './sound.js';

const canvas = document.getElementById('game-canvas');
const hud = new HUD(document);
const sound = new SoundEffects(document);
const game = new Game(
  canvas,
  (state) => hud.showScreen(state),
  (snapshot) => hud.update(snapshot),
  (effect) => sound.play(effect),
);

connectControls(game, document, canvas, sound);

let previousTime = 0;
function animate(timestamp) {
  const deltaSeconds = previousTime ? (timestamp - previousTime) / 1000 : 0;
  previousTime = timestamp;
  game.frame(deltaSeconds);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
