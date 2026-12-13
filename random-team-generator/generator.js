(() => {
  const $ = id => document.getElementById(id);
  const names = $('names'), count = $('team-count'), results = $('team-results');
  const status = $('team-status'), error = $('team-error');
  function emit(event) {
    try { if (typeof track === 'function') track(event,{utility_name:'random-team-generator'}); } catch {}
  }
  function clear() { results.replaceChildren(); status.textContent = ''; error.textContent = ''; }
  names.addEventListener('input', clear);
  count.addEventListener('input', clear);
  $('team-form').addEventListener('submit', event => {
    event.preventDefault();
    clear();
    try {
      const teams = TeamGenerator.split(TeamGenerator.parse(names.value), Number(count.value));
      for (const [i,team] of teams.entries()) {
        const card = document.createElement('section'), heading = document.createElement('h2'), list = document.createElement('ul');
        heading.textContent = 'Team ' + (i+1) + ' (' + team.length + ')';
        for (const name of team) { const li = document.createElement('li'); li.textContent = name; list.append(li); }
        card.append(heading,list); results.append(card);
      }
      status.textContent = teams.length + ' teams generated.';
      emit('utility_use');
    } catch (e) { error.textContent = e.message; }
  });
  emit('utility_view');
})();
