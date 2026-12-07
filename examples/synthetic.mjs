import { EventBus } from '../src/eventBus.mjs';
import { RunningStats } from '../src/runningStats.mjs';
// Deterministic synthetic sensor observations. No environment variables, network, or filesystem inputs.
const bus = new EventBus(); const stats = new RunningStats(); const seen = new Set();
bus.on('observation', event => {
  if (seen.has(event.id)) return;
  seen.add(event.id); stats.add(event.value);
});
for (let id = 0; id < 1000; id++) {
  const event = { id, value: (id * 17) % 101 };
  bus.emit('observation', event); if (id % 10 === 0) bus.emit('observation', event);
}
console.log(JSON.stringify({ source: 'synthetic-sensor-sequence', emitted: 1100, ...stats.snapshot() }, null, 2));
bus.clear();
