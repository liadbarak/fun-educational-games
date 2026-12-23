/* Page controller. Existing utility styles, random helper and analytics are reused. */
class NeverHaveIEverPage {
  constructor(root, options = {}) {
    this.root = root;
    this.source = options.source;
    this.writeClipboard = options.writeClipboard || (text => navigator.clipboard.writeText(text));
    this.analytics = options.analytics || (() => {});
    this.current = [];
    this.copying = false;
    this.categoryNames = {all: 'All Categories', classic: 'Classic', funny: 'Funny', food: 'Food', classroom: 'Classroom'};
    this.$('nhie-form').addEventListener('submit', event => { event.preventDefault(); this.generate(); });
    ['statement-count', 'statement-category'].forEach(id => this.$(id).addEventListener('change', () => this.generate()));
    this.$('copy-statements').addEventListener('click', () => this.copy());
    this.generate(false);
    this.emit('utility_view');
  }
  $(id) { return this.root.querySelector('#' + id); }
  emit(event, params = {}) { try { this.analytics(event, {utility_name: 'never-have-i-ever', ...params}); } catch {} }
  generate(trackUse = true) {
    this.$('statement-error').textContent = '';
    const count = Number(this.$('statement-count').value), category = this.$('statement-category').value;
    try {
      const statements = NeverHaveIEverGenerator.generate({count, category, previous: this.current}, this.source);
      this.current = statements;
      this.$('statement-results').replaceChildren(...statements.map(statement => {
        const li = document.createElement('li');
        li.className = 'result-chip';
        li.textContent = statement;
        return li;
      }));
      this.$('statement-results').classList.toggle('single', statements.length === 1);
      this.$('generate-statements').textContent = count === 1 ? 'New Statement' : 'New Statements';
      this.$('copy-statements').disabled = this.copying;
      this.$('copy-fallback').hidden = true;
      this.$('manual-copy').value = '';
      const label = this.categoryNames[category];
      this.$('result-label').textContent = label;
      this.$('statement-status').textContent = count === 1 ? label + ': ' + statements[0] : label + ': ' + count + ' statements ready.';
      if (trackUse) this.emit('utility_use', {count, category});
    } catch (error) { this.$('statement-error').textContent = error.message; }
  }
  async copy() {
    if (!this.current.length || this.copying) return;
    const text = this.current.join('\n');
    this.copying = true;
    this.$('copy-statements').disabled = true;
    try {
      await this.writeClipboard(text);
      this.$('statement-status').textContent = text === this.current.join('\n') ? 'Statements copied.' : 'Your previous statements were copied.';
      this.emit('utility_copy');
    } catch {
      this.$('copy-fallback').hidden = false;
      this.$('manual-copy').value = text;
      this.$('manual-copy').focus();
      this.$('manual-copy').select();
      this.$('statement-status').textContent = 'Automatic copy is unavailable. Copy the selected statements below.';
    } finally {
      this.copying = false;
      this.$('copy-statements').disabled = this.current.length === 0;
    }
  }
}
