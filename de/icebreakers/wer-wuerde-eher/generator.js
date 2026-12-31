/* Seiten-Controller. Vorhandene Utility-Styles, Zufallshelfer und Analytics werden wiederverwendet. */
class WerWuerdeEherPage {
  constructor(root, options = {}) {
    this.root = root;
    this.source = options.source;
    this.writeClipboard = options.writeClipboard || (text => navigator.clipboard.writeText(text));
    this.analytics = options.analytics || (() => {});
    this.current = [];
    this.category = 'any';
    this.copying = false;
    this.categoryNames = {any: 'Wer würde eher?', lustig: 'Lustig', arbeit: 'Team und Büro', schule: 'Klassenzimmer'};
    this.$('wwe-form').addEventListener('submit', event => { event.preventDefault(); this.generate(); });
    root.querySelectorAll('[data-wwe-category]').forEach(button => button.addEventListener('click', () => {
      this.category = button.dataset.wweCategory;
      this.generate();
    }));
    this.$('question-count').addEventListener('change', () => this.generate());
    this.$('copy-questions').addEventListener('click', () => this.copy());
    this.generate(false);
    this.emit('utility_view');
  }
  $(id) { return this.root.querySelector('#' + id); }
  emit(event, params = {}) { try { this.analytics(event, {utility_name: 'wer-wuerde-eher', ...params}); } catch {} }
  generate(trackUse = true) {
    this.$('question-error').textContent = '';
    const count = Number(this.$('question-count').value);
    try {
      const questions = WerWuerdeEherGenerator.generate({count, category: this.category, previous: this.current}, this.source);
      this.current = questions;
      this.$('question-results').replaceChildren(...questions.map(question => {
        const li = document.createElement('li');
        li.className = 'result-chip';
        li.textContent = question;
        return li;
      }));
      this.$('question-results').classList.toggle('single', questions.length === 1);
      this.$('copy-questions').disabled = this.copying;
      this.$('copy-fallback').hidden = true;
      this.$('manual-copy').value = '';
      const label = this.categoryNames[this.category];
      this.root.querySelectorAll('[data-wwe-category]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.wweCategory === this.category)));
      this.$('result-label').textContent = label;
      this.$('question-status').textContent = count === 1 ? label + ': ' + questions[0] : label + ': ' + count + ' Fragen bereit.';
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
      this.$('question-status').textContent = text === this.current.join('\n') ? 'Fragen kopiert.' : 'Deine vorherigen Fragen wurden kopiert.';
      this.emit('utility_copy');
    } catch {
      this.$('copy-fallback').hidden = false;
      this.$('manual-copy').value = text;
      this.$('manual-copy').focus();
      this.$('manual-copy').select();
      this.$('question-status').textContent = 'Automatisches Kopieren ist nicht verfügbar. Kopiere die markierten Fragen unten.';
    } finally {
      this.copying = false;
      this.$('copy-questions').disabled = this.current.length === 0;
    }
  }
}
