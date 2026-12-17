/* Page controller. Existing utility styles, random helper and analytics are reused. */
class IcebreakerPage {
  constructor(root, options = {}) {
    this.root = root;
    this.source = options.source;
    this.writeClipboard = options.writeClipboard || (text => navigator.clipboard.writeText(text));
    this.analytics = options.analytics || (() => {});
    this.current = [];
    this.copying = false;
    this.categoryNames = {all: 'All Categories', 'getting-to-know': 'Getting to Know You', work: 'Work and Meetings', funny: 'Funny', deep: 'Deep', classroom: 'Classroom'};
    this.$('icebreaker-form').addEventListener('submit', event => { event.preventDefault(); this.generate(); });
    ['question-count', 'question-category'].forEach(id => this.$(id).addEventListener('change', () => this.generate()));
    this.$('copy-questions').addEventListener('click', () => this.copy());
    this.generate(false);
    this.emit('utility_view');
  }
  $(id) { return this.root.querySelector('#' + id); }
  emit(event, params = {}) { try { this.analytics(event, {utility_name: 'icebreakers', ...params}); } catch {} }
  generate(trackUse = true) {
    this.$('question-error').textContent = '';
    const count = Number(this.$('question-count').value), category = this.$('question-category').value;
    try {
      const questions = IcebreakerGenerator.generate({count, category, previous: this.current}, this.source);
      this.current = questions;
      this.$('question-results').replaceChildren(...questions.map(question => {
        const li = document.createElement('li');
        li.className = 'result-chip';
        li.textContent = question;
        return li;
      }));
      this.$('question-results').classList.toggle('single', questions.length === 1);
      this.$('generate-questions').textContent = count === 1 ? 'New Question' : 'New Questions';
      this.$('copy-questions').disabled = this.copying;
      this.$('copy-fallback').hidden = true;
      this.$('manual-copy').value = '';
      const label = this.categoryNames[category];
      this.$('result-label').textContent = label;
      this.$('question-status').textContent = count === 1 ? label + ': ' + questions[0] : label + ': ' + count + ' questions ready.';
      if (trackUse) this.emit('utility_use', {count, category});
    } catch (error) { this.$('question-error').textContent = error.message; }
  }
  async copy() {
    if (!this.current.length || this.copying) return;
    const text = this.current.join('\n');
    this.copying = true;
    this.$('copy-questions').disabled = true;
    try {
      await this.writeClipboard(text);
      this.$('question-status').textContent = text === this.current.join('\n') ? 'Questions copied.' : 'Your previous questions were copied.';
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
