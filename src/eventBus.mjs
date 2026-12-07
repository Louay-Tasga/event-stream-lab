/** Payloads and listener errors are never logged or sent outside this process. */
export class EventBus {
  #listeners = new Map();
  #onError;
  constructor(onError = () => {}) { this.#onError = onError; }
  on(name, listener) {
    if (typeof listener !== 'function') throw new TypeError('Listener must be a function');
    const set = this.#listeners.get(name) ?? new Set();
    this.#listeners.set(name, set); set.add(listener);
    return () => { set.delete(listener); if (!set.size) this.#listeners.delete(name); };
  }
  once(name, listener) {
    const off = this.on(name, payload => { off(); return listener(payload); });
    return off;
  }
  #report(error) {
    try { Promise.resolve(this.#onError(error)).catch(() => {}); } catch { /* Error observers cannot crash dispatch. */ }
  }
  emit(name, payload) {
    // Snapshot listeners: removals/additions affect subsequent emissions.
    for (const listener of [...(this.#listeners.get(name) ?? [])]) {
      try { Promise.resolve(listener(payload)).catch(error => this.#report(error)); }
      catch (error) { this.#report(error); }
    }
  }
  clear() { this.#listeners.clear(); }
}
