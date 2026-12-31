/* Page controller. Existing utility styles, random helper and analytics are reused. */
class DrawingWordsPage {
  constructor(root, options = {}) {
    this.root = root;
    this.source = options.source;
    this.writeClipboard = options.writeClipboard || (text => navigator.clipboard.writeText(text));
    this.analytics = options.analytics || (() => {});
    this.current = [];
    this.category = 'any';
    this.copying = false;
    this.categoryNames = {any: 'Drawing words', easy: 'Easy', hard: 'Hard', actions: 'Actions'};
    this.$('dw-form').addEventListener('submit', event => { event.preventDefault(); this.generate(); });
    root.querySelectorAll('[data-dw-category]').forEach(button => button.addEventListener('click', () => {
      this.category = button.dataset.dwCategory;
      this.generate();
    }));
    this.$('word-count').addEventListener('change', () => this.generate());
    this.$('copy-words').addEventListener('click', () => this.copy());
    this.generate(false);
    this.emit('utility_view');
  }
  $(id) { return this.root.querySelector('#' + id); }
  emit(event, params = {}) { try { this.analytics(event, {utility_name: 'drawing-words', ...params}); } catch {} }
  generate(trackUse = true) {
    this.$('word-error').textContent = '';
    const count = Number(this.$('word-count').value);
    try {
      const words = DrawingWordsGenerator.generate({count, category: this.category, previous: this.current}, this.source);
      this.current = words;
      this.$('word-results').replaceChildren(...words.map(word => {
        const li = document.createElement('li');
        li.className = 'result-chip';
        li.textContent = word;
        return li;
      }));
      this.$('word-results').classList.toggle('single', words.length === 1);
      this.$('copy-words').disabled = this.copying;
      this.$('copy-fallback').hidden = true;
      this.$('manual-copy').value = '';
      const label = this.categoryNames[this.category];
      this.root.querySelectorAll('[data-dw-category]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.dwCategory === this.category)));
      this.$('result-label').textContent = label;
      this.$('word-status').textContent = count === 1 ? label + ': ' + words[0] : label + ': ' + count + ' words ready.';
      if (trackUse) this.emit('utility_use', {count, category: this.category});
    } catch (error) { this.$('word-error').textContent = error.message; }
  }
  async copy() {
    if (!this.current.length || this.copying) return;
    const text = this.current.join('\n');
    this.copying = true;
    this.$('copy-words').disabled = true;
    try {
      await this.writeClipboard(text);
      this.$('word-status').textContent = 'Words copied.';
      this.emit('utility_copy');
    } catch {
      this.$('copy-fallback').hidden = false;
      this.$('manual-copy').value = text;
      this.$('manual-copy').focus();
      this.$('manual-copy').select();
      this.$('word-status').textContent = 'Automatic copy is unavailable. Copy the selected words below.';
    } finally {
      this.copying = false;
      this.$('copy-words').disabled = this.current.length === 0;
    }
  }
}
