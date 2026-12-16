class NumberMemory {
  constructor(records, render, random = Math.random, clock = globalThis) {
    this.records = records;
    this.render = render;
    this.random = random;
    this.clock = clock;
    this.phase = 'ready';
    this.score = 0;
    const best = records.read('number-memory');
    this.best = Number.isSafeInteger(best) && best > 0 ? best : 0;
  }

  static duration(length) {
    return 1500 + 500 * length;
  }

  start() {
    this.clock.clearTimeout(this.timer);
    this.score = 0;
    this.present();
  }

  wait(delay, action) {
    const round = this.round;
    this.timer = this.clock.setTimeout(() => {
      if (this.round === round) action();
    }, delay);
  }

  present() {
    this.round = {};
    this.phase = 'study';
    this.digits = Array.from({ length: this.score + 3 }, () => Math.floor(this.random() * 10)).join('');
    this.render(this);
    this.wait(NumberMemory.duration(this.digits.length), () => {
      this.phase = 'recall';
      this.render(this);
    });
  }

  submit(answer) {
    if (this.phase !== 'recall') return;
    if (typeof answer !== 'string' || !/^[0-9]+$/.test(answer)) return 'invalid';
    if (answer !== this.digits) {
      this.phase = 'over';
    } else {
      this.phase = 'success';
      this.score++;
      if (this.score > this.best) {
        this.best = this.score;
        this.records.write('number-memory', this.best);
      }
      this.wait(1200, () => this.present());
    }
    this.render(this);
  }
}

if (typeof module !== 'undefined') module.exports = NumberMemory;
