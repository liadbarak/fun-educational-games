// The existing number UI only supports English and German. Keep the Spanish
// page wiring here and delegate all sampling to the shared RandomTools model.
(() => {
  const tool = document.body.dataset.utility;
  const $ = id => document.getElementById(id);
  const results = $('results');
  const history = $('history');
  const initialResults = results.textContent;
  const rangeMessage = 'Introduce límites enteros entre −1 000 000 000 y 1 000 000 000.';
  const quantityMessage = 'Introduce una cantidad entera del 1 al 100.';
  const modelErrors = {
    'Choose between 1 and 100 numbers.': quantityMessage,
    'Enter a valid whole-number range between −1,000,000,000 and 1,000,000,000.': rangeMessage + ' El mínimo debe ser menor o igual que el máximo.',
    'Your range has fewer numbers than requested. Reduce the quantity or allow repeats.': 'El rango tiene menos números distintos de los que pediste. Reduce la cantidad o permite repeticiones.'
  };
  let current = [];

  function emit(event, params = {}) {
    try { track(event, { utility_name: tool, ...params }); } catch {}
  }

  function read(id) {
    const value = $(id).value.trim();
    return value === '' ? NaN : Number(value);
  }

  for (const [id, message] of Object.entries({ minimum: rangeMessage, maximum: rangeMessage, quantity: quantityMessage })) {
    const input = $(id);
    input.addEventListener('invalid', () => input.setCustomValidity(message));
    input.addEventListener('input', () => input.setCustomValidity(''));
  }

  $('utility-form').addEventListener('submit', event => {
    event.preventDefault();
    $('error').textContent = '';
    $('status').textContent = '';
    const min = read('minimum');
    const max = read('maximum');
    const count = read('quantity');
    const unique = $('unique').checked;

    try {
      current = RandomTools.numbers(min, max, count, unique);
    } catch (error) {
      $('error').textContent = modelErrors[error.message] ?? 'No se pudo completar el sorteo. Inténtalo de nuevo.';
      return;
    }

    results.replaceChildren(...current.map(value => {
      const chip = document.createElement('span');
      chip.className = 'result-chip';
      chip.textContent = value;
      return chip;
    }));
    results.classList.toggle('single', current.length === 1);
    $('copy-results').disabled = false;

    const values = current.join(', ');
    const range = `de ${min} a ${max}`;
    const quantity = count === 1 ? '1 número' : `${count} números`;
    $('status').textContent = `${quantity} ${range}${unique ? ', sin repeticiones en este sorteo' : ''}: ${values}.`;
    const item = document.createElement('li');
    item.textContent = `${range}: ${values}`;
    history.prepend(item);
    while (history.children.length > 10) history.lastChild.remove();
    $('history-empty').hidden = true;
    emit('utility_use', { count, no_repeats: unique });
  });

  $('clear-results').addEventListener('click', () => {
    current = [];
    results.textContent = initialResults;
    history.replaceChildren();
    $('history-empty').hidden = false;
    $('copy-results').disabled = true;
    $('error').textContent = '';
    $('status').textContent = 'Se borraron los resultados y el historial.';
  });

  $('copy-results').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(current.join(', '));
      $('status').textContent = 'Resultados copiados.';
      emit('utility_copy');
    } catch {
      $('status').textContent = 'No se pueden copiar los resultados automáticamente. Selecciónalos arriba para copiarlos.';
    }
  });

  document.querySelectorAll('[data-range]').forEach(button => button.addEventListener('click', () => {
    $('minimum').value = 1;
    $('maximum').value = button.dataset.range;
    $('minimum').setCustomValidity('');
    $('maximum').setCustomValidity('');
    $('error').textContent = '';
    $('status').textContent = `Rango seleccionado: 1–${button.dataset.range}. Pulsa «Generar números» para iniciar el sorteo.`;
  }));
  document.querySelectorAll('[data-utility-link]').forEach(link => link.addEventListener('click', () => {
    emit('utility_to_utility', { from_utility: tool, to_utility: link.dataset.utilityLink });
  }));
  document.querySelectorAll('[data-game-link]').forEach(link => link.addEventListener('click', () => {
    emit('utility_to_game', { game_name: link.dataset.gameLink });
  }));
  emit('utility_view');
  renderFooter('/');
})();
