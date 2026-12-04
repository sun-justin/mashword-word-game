// Shot staging for screenshots: drive the game to a real, reachable state
// with its own API, paint it, then set window.__shotReady for the
// screenshot script. ?shot=start shows the title, ?shot=play a round in
// progress, ?shot=end a finished game.
import { SCREEN_OVER } from './game.js';

function wrongLetter(expected) {
  return expected === 'z' ? 'q' : 'z';
}

function solveRound(game) {
  const word = game.state.current.w;
  for (const letter of word) game.typeLetter(letter);
}

export function stageShot(name, game, renderer, onGameOver) {
  if (name === 'play') {
    game.start();
    const word = game.state.current.w;
    for (let i = 0; i < Math.min(3, word.length); i += 1) game.typeLetter(word[i]);
  } else if (name === 'end') {
    game.start();
    for (let round = 0; round < 10; round += 1) {
      if (round <= 6) {
        solveRound(game);
      } else if (round === 7) {
        const word = game.state.current.w;
        game.typeLetter(wrongLetter(word[0]));
        game.typeLetter(wrongLetter(word[0]));
        solveRound(game);
      } else if (round === 8) {
        game.hint();
        game.hint();
        solveRound(game);
      } else {
        const word = game.state.current.w;
        for (let i = 0; i < Math.min(4, word.length); i += 1) game.typeLetter(word[i]);
        game.tick(60);
      }
      game.next();
    }
    if (game.state.screen === SCREEN_OVER) onGameOver(game.state.score);
  }
  renderer.render(game.state, '');
  // Paint twice, then signal the screenshot script.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.__shotReady = true;
    });
  });
}
