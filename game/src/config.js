// Mashword settings: one small game, ten rounds, one minute a round.
// Scoring: a solved round is worth 60 plus up to 40 for time left.
// A wrong letter costs 5, a hint costs 10. A round that runs out of time
// keeps 2 points for each letter already placed.
export const ROUNDS_PER_GAME = 10;
export const SECONDS_PER_ROUND = 60;
export const POINTS_SOLVE = 60;
export const POINTS_TIME_MAX = 40;
export const POINTS_MISS = 5;
export const POINTS_HINT = 10;
export const POINTS_TIMEOUT_LETTER = 2;
export const BEST_KEY = 'mashword-best';

// Final rank titles, by total score out of 1000.
export const RANKS = [
  { min: 900, title: 'Blend Master' },
  { min: 700, title: 'Word Chef' },
  { min: 500, title: 'Mash Maker' },
  { min: 300, title: 'Blend Beginner' },
  { min: 0, title: 'Apprentice Blender' },
];

export function rankFor(score) {
  for (const rank of RANKS) {
    if (score >= rank.min) return rank.title;
  }
  return RANKS[RANKS.length - 1].title;
}
