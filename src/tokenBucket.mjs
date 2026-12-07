/** In-memory FIFO admission control. No I/O or background timer until acquire queues. */
export class TokenBucket {
  #rate; #capacity; #tokens; #last; #clock; #queue = []; #timer; #closed = false; #maxQueue;
  constructor({ ratePerSecond, capacity = 1, maxQueue = 1000, clock = {
    now: () => performance.now(), set: (fn, ms) => setTimeout(fn, ms), clear: id => clearTimeout(id)
  } }) {
    if (!Number.isFinite(ratePerSecond) || ratePerSecond <= 0 || !Number.isInteger(capacity) || capacity < 1 || !Number.isInteger(maxQueue) || maxQueue < 1)
      throw new RangeError('Invalid bucket limits');
    this.#rate = ratePerSecond; this.#capacity = capacity; this.#tokens = capacity;
    this.#clock = clock; this.#last = clock.now(); this.#maxQueue = maxQueue;
  }
  #refill() {
    const now = this.#clock.now();
    this.#tokens = Math.min(this.#capacity, this.#tokens + Math.max(0, now - this.#last) * this.#rate / 1000);
    this.#last = Math.max(this.#last, now);
  }
  acquire() {
    if (this.#closed) return Promise.reject(new Error('Bucket closed'));
    this.#refill();
    if (!this.#queue.length && this.#tokens >= 1) { this.#tokens--; return Promise.resolve(); }
    if (this.#queue.length >= this.#maxQueue) return Promise.reject(new Error('Queue full'));
    const result = new Promise((resolve, reject) => this.#queue.push({ resolve, reject }));
    this.#drain(); return result;
  }
  #drain() {
    if (this.#closed) return;
    this.#refill();
    while (this.#tokens >= 1 && this.#queue.length) { this.#tokens--; this.#queue.shift().resolve(); }
    if (this.#queue.length && this.#timer === undefined) {
      this.#timer = this.#clock.set(() => { this.#timer = undefined; this.#drain(); }, Math.ceil((1 - this.#tokens) * 1000 / this.#rate));
    }
  }
  close() {
    this.#closed = true;
    if (this.#timer !== undefined) this.#clock.clear(this.#timer);
    this.#timer = undefined;
    for (const item of this.#queue.splice(0)) item.reject(new Error('Bucket closed'));
  }
}
