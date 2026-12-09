// Supply Spanish strings before the shared component builds its controls.
class SpanishWheel extends RandomWheel {
  build() {
    this.text = {
      canvas: 'Ruleta con opciones editables',
      spin: 'GIRAR',
      result: 'Tu resultado:',
      spinAgain: 'Volver a girar',
      removeWinner: 'Quitar resultado',
      options: 'Opciones de la ruleta',
      add: 'Añadir opción',
      paste: 'Pegar una lista',
      perLine: 'Una opción por línea',
      apply: 'Usar esta lista',
      note: 'Edita las opciones o pega hasta 100, una por línea.',
      option: number => `Opción ${number}`,
      remove: (value, number) => `Quitar ${value || `la opción ${number}`}`,
      count: count => count === 1 ? '1 opción' : `${count} opciones`,
      blank: 'Completa o quita la opción vacía antes de girar.',
      minimum: 'Añade al menos dos opciones antes de girar.',
      pasteMinimum: 'Pega al menos dos líneas con texto.',
      removed: value => `Se quitó «${value}». Puedes volver a girar cuando quieras.`,
      emptyWheel: 'Añade opciones'
    };
    super.build();
  }
}

new SpanishWheel(document.getElementById('random-wheel'), {
  options: ['Pizza', 'Sushi', 'Hamburguesa', 'Pasta', 'Tacos', 'Ensalada'],
  analytics: track,
  pageName: 'spin-the-wheel'
});

track('utility_view', { utility_name: 'spin-the-wheel' });
document.querySelectorAll('[data-game-link]').forEach(link => {
  link.addEventListener('click', () => track('utility_to_game', {
    utility_name: 'spin-the-wheel',
    game_name: link.dataset.gameLink
  }));
});
renderFooter('/');
