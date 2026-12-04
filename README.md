[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sun-justin/mashword-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sun-justin/mashword-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Entry for [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) on make.fun. Referral code: 1z18vzyj — https://make.fun/r/1z18vzyj

# Mashword — Two words walk in. One word walks out.

A small, complete word game. Each round mashes two words into one
portmanteau — `BREAKFAST + LUNCH = BRUNCH` — and you type the blend,
letter by letter, against the clock.

## How to play

1. Read the clue. Two words are mashed into one — the **bold** parts are
   what each word lends to the blend.
2. Type the blend, letter by letter. Green means right; a wrong letter
   shakes and costs 5 points.
3. Stuck? A hint fills the next letter for 10 points.
4. Solve a round for 60 points plus up to 40 for time left. Ten rounds,
   60 seconds each. Best score is remembered in your browser.

Keyboard or mouse: type letters, or tap the on-screen keys. `Backspace`
deletes, `H` is a hint, `Enter` continues.

## The twist

Every answer is a real portmanteau, and the game shows you the recipe:
which part each parent word lent. You are not guessing a word — you are
rebuilding it from its parents.

## Play it

No install, no network. Serve `game/` with any static server and open
`index.html` in desktop Chrome:

```
node serve.ts
# open http://localhost:8080
```

`?seed=N` replays one exact game; `?shot=start|play|end` stages a
screenshot state. 48 blends, 10 rounds a game.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json`.
