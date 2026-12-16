class ReactionTime {
  constructor(records, render, random = Math.random, clock = globalThis, now = () => Date.now()) {
    this.records = records;
    this.render = render;
    this.random = random;
    this.clock = clock;
    this.now = now;
    this.phase = 'ready';
    this.times = [];
    this.score = 0;
    const best = records.read('reaction-time');
    this.best = Number.isSafeInteger(best) && best > 0 ? best : 0;
  }

  static ROUNDS = 5;

  static delay(random) {
    return 2000 + Math.floor(random() * 3000);
  }

  wait(delay, action) {
    const round = this.round;
    this.timer = this.clock.setTimeout(() => {
      if (this.round === round) action();
    }, delay);
  }

  start() {
    this.clock.clearTimeout(this.timer);
    this.times = [];
    this.score = 0;
    this.arm();
  }

  arm() {
    this.round = {};
    this.phase = 'wait';
    this.render(this);
    this.wait(ReactionTime.delay(this.random), () => {
      this.phase = 'go';
      this.goTime = this.now();
      this.render(this);
    });
  }

  press() {
    if (this.phase === 'wait') {
      this.clock.clearTimeout(this.timer);
      this.round = {};
      this.phase = 'early';
      this.render(this);
      this.wait(1500, () => this.arm());
      return;
    }
    if (this.phase !== 'go') return;
    this.last = Math.max(1, Math.round(this.now() - this.goTime));
    this.times.push(this.last);
    if (this.times.length === ReactionTime.ROUNDS) {
      this.phase = 'done';
      this.score = Math.round(this.times.reduce((sum, ms) => sum + ms, 0) / this.times.length);
      if (!this.best || this.score < this.best) {
        this.best = this.score;
        this.records.write('reaction-time', this.best);
      }
    } else {
      this.phase = 'result';
      this.round = {};
      this.wait(1200, () => this.arm());
    }
    this.render(this);
  }
}

if (typeof module !== 'undefined') module.exports = ReactionTime;
