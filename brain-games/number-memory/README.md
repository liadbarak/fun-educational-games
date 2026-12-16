# Number Memory

Start with three independent digits, including leading zeros. Each exact
answer earns one point. A fresh string of score + 3 digits is visible for
1500 + 500 ms per digit. Recall has no timer. Empty or non-digit entries
can be retried. A wrong digit string ends play. Restart invalidates the
pending study or success callback and begins a fresh three-digit round.

HighScore stores best:number-memory. Shared game_start, game_restart,
game_progress (third point) and game_over events carry game_name and score
only. Never send the stimulus or the player's entry.

Run node --test tests/number-memory.test.js at the root and npm test under
.github/browser for the game and the three-card /brain-games/ hub.
