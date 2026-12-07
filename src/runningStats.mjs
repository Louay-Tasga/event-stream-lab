/** Welford's online sample statistics; added for the synthetic demonstration. */
export class RunningStats {
  #n = 0; #mean = 0; #m2 = 0;
  add(value) {
    if (!Number.isFinite(value)) throw new TypeError('Finite observation required');
    const n = this.#n + 1, delta = value - this.#mean;
    const mean = this.#mean + delta / n, m2 = this.#m2 + delta * (value - mean);
    if (!Number.isFinite(mean) || !Number.isFinite(m2)) throw new RangeError('Numeric overflow');
    this.#n = n; this.#mean = mean; this.#m2 = m2;
  }
  snapshot() { return { count: this.#n, mean: this.#n ? this.#mean : null, sampleVariance: this.#n > 1 ? this.#m2 / (this.#n - 1) : null }; }
}
