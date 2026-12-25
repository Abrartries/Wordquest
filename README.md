# WordQuest

A word-guessing game with levels, a daily word and friend challenges.

## Where things are

| Folder or file | What it holds |
| --- | --- |
| `src/screens` | One file for each of the 11 screens |
| `src/components` | Reusable pieces: tiles, keyboard, buttons, cards, menu |
| `src/game` | Game rules (colouring guesses, winning, levels), with no visual code |
| `src/data` | Saving and loading, and the list of achievements |
| `src/data/words` | Possible answers (`answers5.ts`), accepted guesses and word list licences |
| `scripts` | Rebuilds the accepted-guess list |
| `src/styles/app.css` | Colours, layout and animations |
| `tests` | Automated checks |

## Progress

- [x] Phase 1: plan
- [x] Phase 2: main interface
- [x] Phase 3: the guessing game
- [ ] Phases 4 to 10: levels and points, lifelines, accounts, leaderboards, challenges, daily word, launch

## Running it on a computer (optional)

This needs [Node.js](https://nodejs.org) version 22 or newer. In a terminal, inside this folder:

```bash
npm install
```

```bash
npm run dev
```

Then open the address it prints. `npm test` runs the automated checks and `npm run build` makes the version for a web host.
