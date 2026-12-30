/* Page controller. Existing utility styles, random helper and analytics are reused. */
class ThisOrThatPage {
  constructor(root, options = {}) {
    this.root = root;
    this.source = options.source;
    this.writeClipboard = options.writeClipboard || (text => navigator.clipboard.writeText(text));
    this.analytics = options.analytics || (() => {});
    this.current = [];
    this.category = 'any';
    this.copying = false;
    this.categoryNames = {any: 'This or That', food: 'Food', fun: 'Everyday fun', work: 'Work and school'};
    this.$('tot-form').addEventListener('submit', event => { event.preventDefault(); this.generate(); });
    root.querySelectorAll('[data-tot-category]').forEach(button => button.addEventListener('click', () => {
      this.category = button.dataset.totCategory;
      this.generate();
    }));
    this.$('question-count').addEventListener('change', () => this.generate());
    this.$('copy-questions').addEventListener('click', () => this.copy());
    this.generate(false);
    this.emit('utility_view');
  }
  $(id) { return this.root.querySelector('#' + id); }
  emit(event, params = {}) { try { this.analytics(event, {utility_name: 'this-or-that', ...params}); } catch {} }
  generate(trackUse = true) {
    this.$('question-error').textContent = '';
    const count = Number(this.$('question-count').value);
    try {
      const pairs = ThisOrThatGenerator.generate({count, category: this.category, previous: this.current}, this.source);
      this.current = pairs;
      this.$('question-results').replaceChildren(...pairs.map(pair => {
        const li = document.createElement('li');
        li.className = 'result-chip';
        li.textContent = pair;
        return li;
      }));
      this.$('question-results').classList.toggle('single', pairs.length === 1);
      this.$('copy-questions').disabled = this.copying;
      this.$('copy-fallback').hidden = true;
      this.$('manual-copy').value = '';
      const label = this.categoryNames[this.category];
      this.root.querySelectorAll('[data-tot-category]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.totCategory === this.category)));
      this.$('result-label').textContent = label;
      this.$('question-status').textContent = count === 1 ? label + ': ' + pairs[0] : label + ': ' + count + ' questions ready.';
      if (trackUse) this.emit('utility_use', {count, category: this.category});
    } catch (error) { this.$('question-error').textContent = error.message; }
  }
  async copy() {
    if (!this.current.length || this.copying) return;
    const text = this.current.join('\n');
    this.copying = true;
    this.$('copy-questions').disabled = true;
    try {
      await this.writeClipboard(text);
      this.$('question-status').textContent = 'Questions copied.';
      this.emit('utility_copy');
    } catch {
      this.$('copy-fallback').hidden = false;
      this.$('manual-copy').value = text;
      this.$('manual-copy').focus();
      this.$('manual-copy').select();
      this.$('question-status').textContent = 'Automatic copy is unavailable. Copy the selected questions below.';
    } finally {
      this.copying = false;
      this.$('copy-questions').disabled = this.current.length === 0;
    }
  }
}
