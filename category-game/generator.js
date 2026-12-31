/* Page controller. Existing utility styles, random helper and analytics are reused.
   The round timer lives here, not in the model: it is presentation, not game data. */
class CategoryGamePage {
  constructor(root, options = {}) {
    this.root = root;
    this.source = options.source;
    this.writeClipboard = options.writeClipboard || (text => navigator.clipboard.writeText(text));
    this.analytics = options.analytics || (() => {});
    this.now = options.now || (() => Date.now());
    this.setInterval = options.setInterval || ((fn, ms) => setInterval(fn, ms));
    this.clearInterval = options.clearInterval || (id => clearInterval(id));
    this.current = null;
    this.theme = 'any';
    this.copying = false;
    this.timerId = null;
    this.remainingMs = 0;
    this.endAt = 0;
    this.themeNames = {any: 'All categories', classic: 'Classic', food: 'Food', kids: 'Kids'};
    this.$('cg-form').addEventListener('submit', event => { event.preventDefault(); this.generate(); });
    root.querySelectorAll('[data-cg-theme]').forEach(button => button.addEventListener('click', () => {
      this.theme = button.dataset.cgTheme;
      this.generate();
    }));
    this.$('category-count').addEventListener('change', () => this.generate());
    this.$('copy-list').addEventListener('click', () => this.copy());
    this.$('timer-minutes').addEventListener('change', () => this.resetTimer());
    this.$('timer-toggle').addEventListener('click', () => this.toggleTimer());
    this.$('timer-reset').addEventListener('click', () => this.resetTimer());
    this.resetTimer();
    this.generate(false);
    this.emit('utility_view');
  }
  $(id) { return this.root.querySelector('#' + id); }
  emit(event, params = {}) { try { this.analytics(event, {utility_name: 'category-game', ...params}); } catch {} }
  generate(trackUse = true) {
    this.$('round-error').textContent = '';
    const count = Number(this.$('category-count').value);
    try {
      const previousLetter = this.current ? this.current.letter : '';
      const round = CategoryGameGenerator.generate({count, theme: this.theme, previousLetter}, this.source);
      this.current = round;
      this.$('round-letter').textContent = round.letter;
      this.$('category-results').replaceChildren(...round.categories.map(category => {
        const li = document.createElement('li');
        li.textContent = category;
        return li;
      }));
      this.$('copy-list').disabled = this.copying;
      this.$('copy-fallback').hidden = true;
      this.$('manual-copy').value = '';
      const label = this.themeNames[this.theme];
      this.root.querySelectorAll('[data-cg-theme]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.cgTheme === this.theme)));
      this.$('round-label').textContent = label;
      this.$('round-status').textContent = label + ': letter ' + round.letter + ', ' + count + ' categories ready.';
      if (trackUse) this.emit('utility_use', {count, theme: this.theme});
    } catch (error) { this.$('round-error').textContent = error.message; }
  }
  roundText() {
    return 'Letter: ' + this.current.letter + '\n' + this.current.categories.map((category, i) => (i + 1) + '. ' + category).join('\n');
  }
  async copy() {
    if (!this.current || this.copying) return;
    const text = this.roundText();
    this.copying = true;
    this.$('copy-list').disabled = true;
    try {
      await this.writeClipboard(text);
      this.$('round-status').textContent = 'Round list copied.';
      this.emit('utility_copy');
    } catch {
      this.$('copy-fallback').hidden = false;
      this.$('manual-copy').value = text;
      this.$('manual-copy').focus();
      this.$('manual-copy').select();
      this.$('round-status').textContent = 'Automatic copy is unavailable. Copy the selected list below.';
    } finally {
      this.copying = false;
      this.$('copy-list').disabled = !this.current;
    }
  }
  /* Timer: a plain countdown. No sounds, nothing blocks the round. */
  formatMs(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
  }
  renderTimer() { this.$('timer-display').textContent = this.formatMs(this.remainingMs); }
  resetTimer() {
    this.stopTicking();
    this.remainingMs = Number(this.$('timer-minutes').value) * 60000;
    this.$('timer-toggle').textContent = 'Start timer';
    this.renderTimer();
  }
  stopTicking() {
    if (this.timerId !== null) { this.clearInterval(this.timerId); this.timerId = null; }
  }
  toggleTimer() {
    if (this.timerId !== null) {
      this.remainingMs = Math.max(0, this.endAt - this.now());
      this.stopTicking();
      this.$('timer-toggle').textContent = 'Resume timer';
      return;
    }
    if (this.remainingMs <= 0) this.resetTimer();
    this.endAt = this.now() + this.remainingMs;
    this.timerId = this.setInterval(() => {
      this.remainingMs = Math.max(0, this.endAt - this.now());
      this.renderTimer();
      if (this.remainingMs <= 0) {
        this.stopTicking();
        this.$('timer-toggle').textContent = 'Start timer';
        this.$('round-status').textContent = "Time's up! Count your unique answers.";
      }
    }, 250);
    this.$('timer-toggle').textContent = 'Pause timer';
    this.emit('utility_use', {action: 'timer_start'});
  }
}
