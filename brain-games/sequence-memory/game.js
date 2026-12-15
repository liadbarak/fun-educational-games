(() => {
  const tiles = [...document.querySelectorAll('.board button')];
  const start = document.querySelector('#start');
  const status = document.querySelector('#status');
  const name = i => tiles[i].getAttribute('aria-label');
  const game = new SequenceGame(HighScore, render);
  const report = event => track(event, { game_name: 'sequence-memory', score: game.score });

  function render(state, active) {
    const { phase, pattern, position, score, best } = state;
    document.querySelector('#level').textContent = pattern.length;
    document.querySelector('#score').textContent = score;
    document.querySelector('#best').textContent = best;
    start.textContent = phase === 'over' ? 'Play again' : 'Restart';
    tiles.forEach((tile, i) => {
      tile.disabled = phase !== 'play';
      tile.classList.toggle('lit', active === i && phase !== 'over');
      tile.classList.toggle('miss', active === i && phase === 'over');
    });
    if (phase === 'watch') {
      status.textContent = active == null ? 'Watch the pattern…' : 'Watch: ' + name(active);
    } else if (phase === 'play') {
      status.textContent = (position ? 'Correct! ' : '') +
        'Your turn · ' + (position + 1) + ' of ' + pattern.length;
    } else if (phase === 'success') {
      status.textContent = 'Correct! One more step coming up.';
      if (score === 3) report('game_progress');
    } else {
      status.textContent = 'Game over. Expected ' + name(pattern[position]) + '.';
      report('game_over');
    }
  }

  document.querySelector('#best').textContent = game.best;
  start.addEventListener('click', () => {
    if (game.phase !== 'ready' && game.phase !== 'over') report('game_restart');
    game.start();
    report('game_start');
  });
  tiles.forEach((tile, i) => tile.addEventListener('click', () => game.choose(i)));
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.repeat && event.key === 'Enter' && event.target.matches('button')) {
      event.preventDefault();
    }
    if (!event.repeat && /^[1-4]$/.test(event.key)) game.choose(Number(event.key) - 1);
  });
})();
