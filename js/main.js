import { Game } from './game.js';
import { HUD } from './hud.js';
import { connectControls } from './controls.js';

const canvas = document.getElementById('game-canvas');
const hud = new HUD(document);
const game = new Game(
  canvas,
  (state) => hud.showScreen(state),
  (snapshot) => hud.update(snapshot),
);

connectControls(game, document, canvas);

let previousTime = 0;
function animate(timestamp) {
  const deltaSeconds = previousTime ? (timestamp - previousTime) / 1000 : 0;
  previousTime = timestamp;
  game.frame(deltaSeconds);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
