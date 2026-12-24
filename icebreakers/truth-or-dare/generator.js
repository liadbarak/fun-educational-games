/* Page controller. Existing utility styles, random helper and analytics are reused. */
class TruthOrDarePage {
  constructor(root, options = {}) {
    this.root = root;
    this.source = options.source;
    this.writeClipboard = options.writeClipboard || (text => navigator.clipboard.writeText(text));
    this.analytics = options.analytics || (() => {});
    this.current = [];
    this.kind = 'any';
    this.copying = false;
    this.kindNames = {any: 'Truth or Dare', truth: 'Truth', dare: 'Dare'};
    this.$('tod-form').addEventListener('submit', event => { event.preventDefault(); this.generate(); });
    root.querySelectorAll('[data-tod-kind]').forEach(button => button.addEventListener('click', () => {
      this.kind = button.dataset.todKind;
      this.generate();
    }));
    this.$('prompt-count').addEventListener('change', () => this.generate());
    this.$('copy-prompts').addEventListener('click', () => this.copy());
    this.generate(false);
    this.emit('utility_view');
  }
  $(id) { return this.root.querySelector('#' + id); }
  emit(event, params = {}) { try { this.analytics(event, {utility_name: 'truth-or-dare', ...params}); } catch {} }
  generate(trackUse = true) {
    this.$('prompt-error').textContent = '';
    const count = Number(this.$('prompt-count').value);
    try {
      const prompts = TruthOrDareGenerator.generate({count, kind: this.kind, previous: this.current}, this.source);
      this.current = prompts;
      this.$('prompt-results').replaceChildren(...prompts.map(prompt => {
        const li = document.createElement('li');
        li.className = 'result-chip';
        li.textContent = prompt;
        return li;
      }));
      this.$('prompt-results').classList.toggle('single', prompts.length === 1);
      this.$('copy-prompts').disabled = this.copying;
      this.$('copy-fallback').hidden = true;
      this.$('manual-copy').value = '';
      const label = this.kindNames[this.kind];
      this.root.querySelectorAll('[data-tod-kind]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.todKind === this.kind)));
      this.$('result-label').textContent = label;
      this.$('prompt-status').textContent = count === 1 ? label + ': ' + prompts[0] : label + ': ' + count + ' prompts ready.';
      if (trackUse) this.emit('utility_use', {count, kind: this.kind});
    } catch (error) { this.$('prompt-error').textContent = error.message; }
  }
  async copy() {
    if (!this.current.length || this.copying) return;
    const text = this.current.join('\n');
    this.copying = true;
    this.$('copy-prompts').disabled = true;
    try {
      await this.writeClipboard(text);
      this.$('prompt-status').textContent = text === this.current.join('\n') ? 'Prompts copied.' : 'Your previous prompts were copied.';
      this.emit('utility_copy');
    } catch {
      this.$('copy-fallback').hidden = false;
      this.$('manual-copy').value = text;
      this.$('manual-copy').focus();
      this.$('manual-copy').select();
      this.$('prompt-status').textContent = 'Automatic copy is unavailable. Copy the selected prompts below.';
    } finally {
      this.copying = false;
      this.$('copy-prompts').disabled = this.current.length === 0;
    }
  }
}
