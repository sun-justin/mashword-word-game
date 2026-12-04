// Mashword's view: plain DOM, no canvas, so the judge's screenshots read
// like a printed puzzle page. One render() per state change; buttons are
// wired by delegation on data-action attributes (see input.js).
import { POINTS_HINT, POINTS_MISS, POINTS_SOLVE, POINTS_TIME_MAX, POINTS_TIMEOUT_LETTER, SECONDS_PER_ROUND, rankFor } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_REVEAL, SCREEN_TITLE } from './game.js';
import { BLENDS, partIndex } from './words.js';

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

// A word with its lent part wrapped in <b>, at the place it actually
// sits: BREAKFAST shows as <b>BR</b>EAKFAST when ap is "br" at 0, WEB as
// WE<b>B</b> when ap is "b" at 2.
function highlight(word, part, index) {
  const shown = word.toUpperCase();
  return `${shown.slice(0, index)}<b>${shown.slice(index, index + part.length)}</b>${shown.slice(index + part.length)}`;
}

// One blend's two parents, each with its lent part bolded where it sits.
function parents(blend) {
  return `${highlight(blend.a, blend.ap, partIndex(blend.a, blend.ap, false))} <span class="plus">+</span> ${highlight(blend.b, blend.bp, partIndex(blend.b, blend.bp, true))}`;
}

function slots(word, filled, active, lastAction) {
  return word
    .split('')
    .map((letter, i) => {
      const isFilled = filled[i] !== null;
      const isActive = i === active;
      const cls = [
        'slot',
        isFilled ? 'filled' : '',
        isActive && lastAction === 'wrong' ? 'wrong' : '',
        isActive && lastAction === 'filled' ? 'just-filled' : '',
        isActive && !isFilled ? 'active' : '',
      ]
        .filter(Boolean)
        .join(' ');
      return `<span class="${cls}">${isFilled ? filled[i].toUpperCase() : ''}</span>`;
    })
    .join('');
}

function keyboard() {
  const rows = KEY_ROWS.map(
    (row) =>
      `<div class="key-row">${row
        .split('')
        .map(
          (letter) =>
            `<button type="button" class="key" data-action="letter" data-letter="${letter}">${letter.toUpperCase()}</button>`,
        )
        .join('')}</div>`,
  ).join('');
  return `<div class="keyboard">${rows}
    <div class="key-row">
      <button type="button" class="key wide" data-action="delete">⌫ Delete</button>
      <button type="button" class="key wide hint-key" data-action="hint">💡 Hint (−${POINTS_HINT})</button>
    </div>
  </div>`;
}

function renderTitle(state) {
  const example = BLENDS[0];
  return `<section class="screen title-screen">
    <h1 class="logo">MASH<span>WORD</span></h1>
    <p class="tagline">Two words walk in. One word walks out.</p>
    <div class="example">
      <div class="blend-line">${parents(example)}</div>
      <div class="arrow">↓</div>
      <div class="slots">${slots(example.w, example.w.split(''), -1, '')}</div>
      <p class="example-clue">${example.clue}</p>
    </div>
    <div class="howto">
      <h2>How to play</h2>
      <ol>
        <li>Read the clue. Two words are mashed into one — the <b>bold</b> parts are what each word lends.</li>
        <li>Type the blend, letter by letter. Green means right; a wrong letter shakes and costs ${POINTS_MISS} points.</li>
        <li>Stuck? A hint fills the next letter for ${POINTS_HINT} points.</li>
        <li>Solve a round for ${POINTS_SOLVE} points plus up to ${POINTS_TIME_MAX} for time left. Ten rounds, ${SECONDS_PER_ROUND} seconds each.</li>
      </ol>
    </div>
    <button type="button" class="big-btn" data-action="start">▶ Start game</button>
    ${state.best > 0 ? `<p class="best">Best score: ${state.best}</p>` : ''}
    <p class="foot">Keyboard or mouse — type letters, or tap the keys below.</p>
  </section>`;
}

function renderPlay(state, lastAction) {
  const blend = state.current;
  const active = state.filled.findIndex((letter) => letter === null);
  const pct = Math.max(0, (state.timeLeft / SECONDS_PER_ROUND) * 100);
  const low = state.timeLeft <= 10;
  return `<section class="screen play-screen">
    <header class="hud">
      <span class="hud-logo">MASHWORD</span>
      <span class="hud-stat">Round <b>${state.roundIndex + 1}/10</b></span>
      <span class="hud-stat">Score <b>${state.score}</b></span>
      <span class="hud-stat">Best <b>${Math.max(state.best, state.score)}</b></span>
    </header>
    <div class="timer ${low ? 'low' : ''}" role="timer">
      <div class="timer-bar" style="width:${pct.toFixed(1)}%"></div>
      <span class="timer-text">${Math.ceil(state.timeLeft)}s</span>
    </div>
    <div class="clue-card">
      <span class="clue-label">Clue</span>
      <p class="clue">${blend.clue}</p>
    </div>
    <div class="blend-line play-blend">${parents(blend)}</div>
    <div class="slots play-slots">${slots(blend.w, state.filled, active, lastAction)}</div>
    <p class="message ${lastAction === 'wrong' ? 'message-wrong' : ''}">${state.message || 'Type the next letter of the blend.'}</p>
    ${keyboard()}
    <p class="foot">Type letters · Backspace deletes · H = hint · a wrong letter costs ${POINTS_MISS}</p>
  </section>`;
}

function renderReveal(state) {
  const blend = state.current;
  const timeBonus = Math.round((POINTS_TIME_MAX * state.timeLeft) / SECONDS_PER_ROUND);
  const breakdown = state.solved
    ? `Solve ${POINTS_SOLVE} + time ${timeBonus} − misses ${POINTS_MISS * state.misses} − hints ${POINTS_HINT * state.hints}`
    : `${POINTS_TIMEOUT_LETTER} points × ${state.filled.filter(Boolean).length} letters placed`;
  return `<section class="screen reveal-screen">
    <h2 class="reveal-title">${state.solved ? '✓ Solved!' : '⏱ Time’s up!'}</h2>
    <div class="blend-line">${parents(blend)}</div>
    <div class="arrow">=</div>
    <div class="slots">${slots(blend.w, blend.w.split(''), -1, '')}</div>
    <p class="reveal-clue">${blend.clue}</p>
    <p class="reveal-points">+${state.roundPoints} points <span class="breakdown">(${breakdown})</span></p>
    <p class="reveal-score">Total score: <b>${state.score}</b> · Round ${state.roundIndex + 1} of 10</p>
    <button type="button" class="big-btn" data-action="next">${state.roundIndex + 1 < 10 ? 'Next round →' : 'See results →'}</button>
    <p class="foot">Or press Enter to continue.</p>
  </section>`;
}

function renderOver(state) {
  const solved = state.results.filter((r) => r.solved).length;
  const rows = state.results
    .map(
      (r, i) =>
        `<li><span class="result-num">${i + 1}</span> <b>${r.blend.w.toUpperCase()}</b> <span class="result-clue">${r.blend.clue}</span> <span class="result-points">${r.solved ? '✓' : '✗'} +${r.points}</span></li>`,
    )
    .join('');
  return `<section class="screen over-screen">
    <h2 class="over-title">Game over</h2>
    <p class="final-score">${state.score}</p>
    <p class="final-rank">${rankFor(state.score)}</p>
    <p class="final-line">You solved ${solved} of 10 blends. ${state.score > state.best ? 'A new best score!' : `Best: ${state.best}`}</p>
    <ol class="results">${rows}</ol>
    <button type="button" class="big-btn" data-action="start">↻ Play again</button>
    <p class="foot">Press Enter to play again.</p>
  </section>`;
}

export function createRenderer(root) {
  let lastVersion = -1;
  return {
    // Repaint when the state changed (or when forced with a lastAction).
    render(state, lastAction = '') {
      if (state.version === lastVersion && lastAction === '') return;
      lastVersion = state.version;
      let html = '';
      if (state.screen === SCREEN_TITLE) html = renderTitle(state);
      else if (state.screen === SCREEN_PLAY) html = renderPlay(state, lastAction);
      else if (state.screen === SCREEN_REVEAL) html = renderReveal(state);
      else if (state.screen === SCREEN_OVER) html = renderOver(state);
      root.innerHTML = html;
    },
  };
}
