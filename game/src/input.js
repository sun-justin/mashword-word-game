// Mashword's input: keyboard plus the on-screen keys, wired by delegation,
// and the frame loop that drives the round timer and the reveal auto-advance.
import { SECONDS_PER_ROUND } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_REVEAL, SCREEN_TITLE } from './game.js';

const REVEAL_AUTO_MS = 1800;

export function createInput(game, renderer, root, onGameOver) {
  let lastAction = '';
  let lastScreen = null;
  let revealShownAt = 0;
  let lastFrame = 0;

  function paint() {
    renderer.render(game.state, lastAction);
    lastAction = '';
  }

  function start() {
    game.start();
    paint();
  }

  function next() {
    game.next();
    if (game.state.screen === SCREEN_OVER) onGameOver(game.state.score);
    paint();
  }

  function act(fn) {
    const result = fn();
    if (typeof result === 'string') lastAction = result;
    paint();
  }

  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    if (action === 'start') start();
    else if (action === 'next') next();
    else if (action === 'letter') act(() => game.typeLetter(button.dataset.letter));
    else if (action === 'delete') act(() => game.deleteLetter());
    else if (action === 'hint') act(() => game.hint());
  });

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const screen = game.state.screen;
    if (screen === SCREEN_TITLE && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      start();
    } else if (screen === SCREEN_PLAY) {
      if (/^[a-zA-Z]$/.test(event.key)) act(() => game.typeLetter(event.key));
      else if (event.key === 'Backspace') {
        event.preventDefault();
        act(() => game.deleteLetter());
      } else if (event.key === 'h' || event.key === 'H') act(() => game.hint());
    } else if (screen === SCREEN_REVEAL && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      next();
    } else if (screen === SCREEN_OVER && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      start();
    }
  });

  function frame(now) {
    if (lastFrame === 0) lastFrame = now;
    const dt = Math.min(0.1, (now - lastFrame) / 1000);
    lastFrame = now;
    const screen = game.state.screen;
    if (screen !== lastScreen) {
      lastScreen = screen;
      if (screen === SCREEN_REVEAL) revealShownAt = now;
    }
    if (screen === SCREEN_PLAY) {
      game.tick(dt);
      // Paint the timer directly; a full re-render happens on real actions.
      const bar = root.querySelector('.timer-bar');
      if (bar) bar.style.width = `${Math.max(0, (game.state.timeLeft / SECONDS_PER_ROUND) * 100).toFixed(1)}%`;
      const text = root.querySelector('.timer-text');
      if (text) text.textContent = `${Math.ceil(game.state.timeLeft)}s`;
      const timer = root.querySelector('.timer');
      if (timer) timer.classList.toggle('low', game.state.timeLeft <= 10);
      paint();
    } else if (screen === SCREEN_REVEAL && now - revealShownAt >= REVEAL_AUTO_MS) {
      next();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
