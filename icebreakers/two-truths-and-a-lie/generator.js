/* Page controller. Existing utility styles, random helper and analytics are reused. */
class TwoTruthsPage {
  constructor(root, options = {}) {
    this.root = root;
    this.source = options.source;
    this.writeClipboard = options.writeClipboard || (text => navigator.clipboard.writeText(text));
    this.analytics = options.analytics || (() => {});
    this.current = [];
    this.theme = 'any';
    this.copying = false;
    this.themeNames = {any: 'Statement ideas', travel: 'Travel ideas', food: 'Food ideas', school: 'Classroom ideas'};
    this.$('ttl-form').addEventListener('submit', event => { event.preventDefault(); this.generate(); });
    root.querySelectorAll('[data-ttl-theme]').forEach(button => button.addEventListener('click', () => {
      this.theme = button.dataset.ttlTheme;
      this.generate();
    }));
    this.$('idea-count').addEventListener('change', () => this.generate());
    this.$('copy-ideas').addEventListener('click', () => this.copy());
    this.generate(false);
    this.emit('utility_view');
  }
  $(id) { return this.root.querySelector('#' + id); }
  emit(event, params = {}) { try { this.analytics(event, {utility_name: 'two-truths-and-a-lie', ...params}); } catch {} }
  generate(trackUse = true) {
    this.$('idea-error').textContent = '';
    const count = Number(this.$('idea-count').value);
    try {
      const ideas = TwoTruthsGenerator.generate({count, theme: this.theme}, this.source);
      this.current = ideas;
      this.$('idea-results').replaceChildren(...ideas.map(idea => {
        const li = document.createElement('li');
        li.className = 'result-chip';
        li.textContent = idea;
        return li;
      }));
      this.$('copy-ideas').disabled = this.copying;
      this.$('copy-fallback').hidden = true;
      this.$('manual-copy').value = '';
      const label = this.themeNames[this.theme];
      this.root.querySelectorAll('[data-ttl-theme]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.ttlTheme === this.theme)));
      this.$('result-label').textContent = label;
      this.$('idea-status').textContent = label + ': ' + count + ' ideas ready.';
      if (trackUse) this.emit('utility_use', {count, theme: this.theme});
    } catch (error) { this.$('idea-error').textContent = error.message; }
  }
  async copy() {
    if (!this.current.length || this.copying) return;
    const text = this.current.join('\n');
    this.copying = true;
    this.$('copy-ideas').disabled = true;
    try {
      await this.writeClipboard(text);
      this.$('idea-status').textContent = text === this.current.join('\n') ? 'Ideas copied.' : 'Your previous ideas were copied.';
      this.emit('utility_copy');
    } catch {
      this.$('copy-fallback').hidden = false;
      this.$('manual-copy').value = text;
      this.$('manual-copy').focus();
      this.$('manual-copy').select();
      this.$('idea-status').textContent = 'Automatic copy is unavailable. Copy the selected ideas below.';
    } finally {
      this.copying = false;
      this.$('copy-ideas').disabled = this.current.length === 0;
    }
  }
}
