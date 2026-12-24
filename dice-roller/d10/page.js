new DiceRoller(document.getElementById('dice-roller'), {
  analytics: track,
  language: document.documentElement.lang,
  pageName: 'dice-roller-d10',
  sides: 10,
  presets: [
    { sides: 10, count: 1, label: 'Roll 1 D10' },
    { sides: 10, count: 2, label: 'Roll 2 D10s' },
    { sides: 100, count: 1, label: 'Percentile (D100)' }
  ]
});

track('utility_view', { utility_name: 'dice-roller-d10' });
document.querySelectorAll('[data-utility-link]').forEach(link => {
  link.addEventListener('click', () => track('utility_to_utility', {
    from_utility: 'dice-roller-d10',
    to_utility: link.dataset.utilityLink
  }));
});
renderFooter('/');
