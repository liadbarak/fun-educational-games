class SequenceGame {
  constructor(records, render, random = Math.random, clock = globalThis) {
    this.records = records;
    this.render = render;
    this.random = random;
    this.clock = clock;
    const saved = records.read('sequence-memory');
    this.best = Number.isSafeInteger(saved) && saved > 0 ? saved : 0;
    this.pattern = [];
    this.score = 0;
    this.phase = 'ready';
  }

  start() {
    this.clock.clearTimeout(this.timer);
    this.pattern = [];
    this.score = 0;
    this.nextLevel();
  }

  nextLevel() {
    this.phase = 'watch';
    this.pattern.push(Math.floor(this.random() * 4));
    this.position = 0;
    this.render(this);
    this.wait(400, () => this.show(0));
  }

  wait(delay, action) {
    const round = this.pattern;
    this.timer = this.clock.setTimeout(() => {
      if (round === this.pattern) action();
    }, delay);
  }

  show(index) {
    if (index === this.pattern.length) {
      this.phase = 'play';
      this.render(this);
      return;
    }
    this.render(this, this.pattern[index]);
    this.wait(600, () => {
      this.render(this);
      this.wait(250, () => this.show(index + 1));
    });
  }

  choose(tile) {
    if (this.phase !== 'play' || !Number.isInteger(tile) || tile < 0 || tile > 3) return;
    if (tile !== this.pattern[this.position]) {
      this.phase = 'over';
    } else if (++this.position === this.pattern.length) {
      this.phase = 'success';
      this.score++;
      if (this.score > this.best) {
        this.best = this.score;
        this.records.write('sequence-memory', this.best);
      }
      this.wait(850, () => this.nextLevel());
    }
    this.render(this, tile);
  }
}

if (typeof module !== 'undefined') module.exports = SequenceGame;
