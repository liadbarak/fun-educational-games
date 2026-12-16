# Reaction Time

Five rounds. Each round waits a random 2000–4999 ms (2000 + floor(random *
3000)), then turns green. A press during the wait is a false start: it never
ends the run, shows "Too soon!" for 1500 ms and re-arms the same round with a
fresh random delay. A press on green records max(1, rounded ms since green).
After the fifth round the score is the rounded average; lower is better.

HighScore stores best:reaction-time (lowest completed average; 0 means unset
and renders as "–"). Shared game_start, game_restart, game_progress (after the
third recorded round) and game_over events carry game_name and score only;
score is the completed-run average and 0 before completion. Never send
individual round times or raw timestamps.

The model takes injected records, render, random, clock and now (defaults
Date.now) so tests control both scheduling and measured time. Restart clears
the pending timer and invalidates stale callbacks via the round token.

Run node --test tests/reaction-time.test.js at the root and npm test under
.github/browser for the game and the four-card /brain-games/ hub.
