(() => {
  const start = document.querySelector('#start');
  const status = document.querySelector('#status');
  const digits = document.querySelector('#digits');
  const form = document.querySelector('form');
  const answer = document.querySelector('#answer');
  const game = new NumberMemory(HighScore, render);
  const report = event => track(event, { game_name: 'number-memory', score: game.score });

  function render(state) {
    const { phase, score, best } = state;
    const recall = phase === 'recall';
    digits.removeAttribute('aria-label');
    digits.textContent = '';
    answer.value = '';
    answer.removeAttribute('aria-invalid');
    form.hidden = !recall;
    answer.disabled = !recall;
    document.querySelector('#display').hidden = recall;
    document.querySelector('#score').textContent = score;
    document.querySelector('#level').textContent = state.digits.length - 2;
    document.querySelector('#best').textContent = best;
    start.textContent = phase === 'over' ? 'Play again' : 'Restart';
    if (phase === 'study') {
      digits.textContent = state.digits;
      status.textContent = 'Remember these ' + state.digits.length + ' digits.';
    } else if (recall) {
      status.textContent = 'Your turn. Take your time.';
      answer.focus();
    } else if (phase === 'success') {
      digits.textContent = 'Correct!';
      status.textContent = 'Next round: one more digit.';
      if (score === 3) report('game_progress');
    } else {
      digits.textContent = state.digits;
      status.textContent = 'Game over. The correct number was:';
      report('game_over');
      start.focus();
    }
  }

  document.querySelector('#best').textContent = game.best;
  start.addEventListener('click', () => {
    if (game.phase !== 'ready' && game.phase !== 'over') report('game_restart');
    game.start();
    report('game_start');
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (game.submit(answer.value) === 'invalid') {
      status.textContent = 'Enter digits 0–9 only, without spaces.';
      answer.setAttribute('aria-invalid', 'true');
      answer.focus();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.repeat) event.preventDefault();
  });
})();
