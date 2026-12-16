(() => {
  const start = document.querySelector('#start');
  const status = document.querySelector('#status');
  const pad = document.querySelector('#pad');
  const game = new ReactionTime(HighScore, render);
  const report = event => track(event, { game_name: 'reaction-time', score: game.score });
  const average = ms => 'Average: ' + ms + ' ms';

  function render(state) {
    const { phase, times, best, last } = state;
    const round = Math.min(times.length + 1, ReactionTime.ROUNDS);
    pad.disabled = phase === 'ready';
    pad.className = phase;
    document.querySelector('#round').textContent = times.length + ' / ' + ReactionTime.ROUNDS;
    document.querySelector('#last').textContent = last ? last + ' ms' : '–';
    document.querySelector('#best').textContent = best ? best + ' ms' : '–';
    start.textContent = phase === 'done' ? 'Play again' : 'Restart';
    if (phase === 'wait') {
      pad.textContent = 'Wait for green…';
      status.textContent = 'Round ' + round + ' of ' + ReactionTime.ROUNDS + '. Click as soon as the panel turns green.';
    } else if (phase === 'go') {
      pad.textContent = 'Click!';
      status.textContent = 'Go!';
    } else if (phase === 'early') {
      pad.textContent = 'Too soon!';
      status.textContent = 'That was before the green. Get ready for a new round.';
    } else if (phase === 'result') {
      pad.textContent = last + ' ms';
      status.textContent = 'Round ' + times.length + ' done. The next one starts in a moment.';
      if (times.length === 3) report('game_progress');
    } else if (phase === 'done') {
      pad.textContent = average(state.score);
      status.textContent = 'Five rounds complete. Lower is faster; restart to try again.';
      report('game_over');
      start.focus();
    }
  }

  document.querySelector('#best').textContent = game.best ? game.best + ' ms' : '–';
  start.addEventListener('click', () => {
    if (game.phase !== 'ready' && game.phase !== 'done') report('game_restart');
    game.start();
    report('game_start');
  });
  pad.addEventListener('click', () => game.press());
  document.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.repeat) event.preventDefault();
  });
})();
