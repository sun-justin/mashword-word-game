// Mashword's state: ten rounds, one blend a round. The player types the
// blend letter by letter, left to right. A letter that matches the next
// slot fills it green; a wrong letter shakes the slot and costs 5 points.
// A hint fills the next letter for 10 points. Solving earns 60 plus up to
// 40 for time left; running out of time keeps 2 points per letter placed.
import {
  POINTS_HINT,
  POINTS_MISS,
  POINTS_SOLVE,
  POINTS_TIMEOUT_LETTER,
  POINTS_TIME_MAX,
  ROUNDS_PER_GAME,
  SECONDS_PER_ROUND,
} from './config.js';
import { pickBlends } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_REVEAL = 'reveal';
export const SCREEN_OVER = 'over';

export function createGame(random, best) {
  const game = {
    screen: SCREEN_TITLE,
    best,
    score: 0,
    roundIndex: 0,
    rounds: [],
    current: null,
    filled: [],
    misses: 0,
    hints: 0,
    timeLeft: SECONDS_PER_ROUND,
    solved: false,
    timedOut: false,
    roundPoints: 0,
    message: '',
    results: [],
    // Bumped on every mutation; the renderer repaints when it changes.
    version: 0,
  };

  function bump() {
    game.version += 1;
  }

  function filledCount() {
    return game.filled.filter((letter) => letter !== null).length;
  }

  function startRound() {
    game.current = game.rounds[game.roundIndex];
    game.filled = Array(game.current.w.length).fill(null);
    game.misses = 0;
    game.hints = 0;
    game.timeLeft = SECONDS_PER_ROUND;
    game.solved = false;
    game.timedOut = false;
    game.roundPoints = 0;
    game.message = `Round ${game.roundIndex + 1} of ${ROUNDS_PER_GAME}: ${game.current.clue}`;
    game.screen = SCREEN_PLAY;
    bump();
  }

  function finishRound() {
    game.results.push({
      blend: game.current,
      solved: game.solved,
      points: game.roundPoints,
      misses: game.misses,
      hints: game.hints,
    });
    game.screen = SCREEN_REVEAL;
    bump();
  }

  function solve() {
    const timeBonus = Math.round((POINTS_TIME_MAX * game.timeLeft) / SECONDS_PER_ROUND);
    game.roundPoints = Math.max(
      0,
      POINTS_SOLVE + timeBonus - POINTS_MISS * game.misses - POINTS_HINT * game.hints,
    );
    game.score += game.roundPoints;
    game.solved = true;
    game.message = `Solved! ${game.current.w.toUpperCase()} — +${game.roundPoints} points.`;
    finishRound();
  }

  function timeOut() {
    game.roundPoints = POINTS_TIMEOUT_LETTER * filledCount();
    game.score += game.roundPoints;
    game.timedOut = true;
    game.message = `Time! The word was ${game.current.w.toUpperCase()} — +${game.roundPoints} points for the letters you placed.`;
    finishRound();
  }

  return {
    get state() {
      return game;
    },

    start() {
      game.rounds = pickBlends(random, ROUNDS_PER_GAME);
      game.score = 0;
      game.roundIndex = 0;
      game.results = [];
      startRound();
    },

    // Type one letter. Returns 'filled', 'solved', 'wrong' or 'ignored'.
    typeLetter(raw) {
      if (game.screen !== SCREEN_PLAY || game.solved) return 'ignored';
      const letter = raw.toLowerCase();
      if (!/^[a-z]$/.test(letter)) return 'ignored';
      const at = filledCount();
      if (at >= game.current.w.length) return 'ignored';
      if (letter === game.current.w[at]) {
        game.filled[at] = letter;
        game.message = '';
        bump();
        if (filledCount() === game.current.w.length) {
          solve();
          return 'solved';
        }
        return 'filled';
      }
      game.misses += 1;
      game.message = `'${letter.toUpperCase()}' is not the next letter — try again.`;
      bump();
      return 'wrong';
    },

    deleteLetter() {
      if (game.screen !== SCREEN_PLAY || game.solved) return false;
      const at = filledCount() - 1;
      if (at < 0) return false;
      game.filled[at] = null;
      game.message = '';
      bump();
      return true;
    },

    // Reveal the next letter. Returns false when there is nothing to reveal.
    hint() {
      if (game.screen !== SCREEN_PLAY || game.solved) return false;
      const at = filledCount();
      if (at >= game.current.w.length) return false;
      game.filled[at] = game.current.w[at];
      game.hints += 1;
      game.message = `Hint: the next letter is '${game.current.w[at].toUpperCase()}'.`;
      bump();
      if (filledCount() === game.current.w.length) solve();
      return true;
    },

    // Advance the clock by dt seconds. Returns true when the round ended.
    // The timer bar and seconds are painted directly by the frame loop,
    // so a tick only bumps the version when the round ends.
    tick(dt) {
      if (game.screen !== SCREEN_PLAY || game.solved) return false;
      game.timeLeft = Math.max(0, game.timeLeft - dt);
      if (game.timeLeft <= 0) {
        timeOut();
        return true;
      }
      return false;
    },

    // Move on from the reveal screen: next round, or game over.
    next() {
      if (game.screen !== SCREEN_REVEAL) return false;
      if (game.roundIndex + 1 < game.rounds.length) {
        game.roundIndex += 1;
        startRound();
        return true;
      }
      game.screen = SCREEN_OVER;
      bump();
      return true;
    },

    toTitle() {
      game.screen = SCREEN_TITLE;
      bump();
    },
  };
}
