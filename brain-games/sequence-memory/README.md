# Sequence Memory

At /brain-games/sequence-memory/ each completed pattern earns one point.
The next level appends one independent draw, including possible repeats.
The model schedules one playback or transition step at a time. Restart
cancels it and replaces the pattern so stale callbacks cannot resume play.

The shared HighScore helper saves best:sequence-memory. A blocked store
leaves the session best in memory. Shared tracking reports game_start,
game_restart during active play, game_progress at three points and game_over
on a mistake, with game_name and score only.

Run node --test tests/sequence-memory.test.js from the root and npm test
from .github/browser. Both viewport projects exercise the public route.
