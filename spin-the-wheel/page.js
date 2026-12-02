const wheel = new RandomWheel(document.getElementById('random-wheel'), {
  language: document.documentElement.lang,
  options: document.documentElement.lang === 'de'
    ? ['Pizza', 'Sushi', 'Burger', 'Nudeln', 'Tacos', 'Salat']
    : ['Pizza', 'Sushi', 'Burger', 'Pasta', 'Tacos', 'Salad'],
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
