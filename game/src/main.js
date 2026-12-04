// Mashword bootstrap: read ?seed=N and ?shot=start|play|end, wire the
// game, the view and the input, and keep the best score in localStorage.
import { BEST_KEY } from './config.js';
import { createGame } from './game.js';
import { createInput } from './input.js';
import { createRandom } from './random.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = params.has('seed') ? Number(params.get('seed')) : Math.floor(Math.random() * 2 ** 31);
const shot = params.get('shot');

const root = document.getElementById('app');
const game = createGame(createRandom(seed), Number(localStorage.getItem(BEST_KEY) || 0));
const renderer = createRenderer(root);

function onGameOver(score) {
  if (score > game.state.best) {
    game.state.best = score;
    try {
      localStorage.setItem(BEST_KEY, String(score));
    } catch {
      // Private mode or no storage: the score still shows this session.
    }
  }
}

renderer.render(game.state, '');
createInput(game, renderer, root, onGameOver);

if (shot === 'start' || shot === 'play' || shot === 'end') {
  stageShot(shot, game, renderer, onGameOver);
}
