# Event Stream Lab

A small, dependency-free laboratory for event dispatch, bounded admission control and online statistics. It demonstrates selected engineering ideas extracted and adapted from a private TypeScript data-processing project. The public candidate uses native JavaScript modules so it runs directly on Node without a compiler or third-party packages.

**Prepared locally; not published.** This folder retains its portfolio inventory name for continuity. The proposed independent repository name is `event-stream-lab`.

## Scope

- Event bus with unsubscribe, reentrant-safe once handlers, snapshot dispatch, and isolated synchronous/asynchronous listener errors.
- Token bucket with FIFO admission, a bounded queue, one scheduled refill, injected time and explicit close behavior.
- Welford running mean/sample variance with finite-value and overflow checks.
- Deterministic synthetic sensor events, duplicate filtering and aggregate-only output.

There are no exchange/blockchain clients, market feeds, wallet types, trading decisions, orders, strategies, operational configuration, keys or personal records. The demo has no network, environment-variable or filesystem inputs. Do not connect this candidate to a live trading system.

```mermaid
flowchart LR
  S[Synthetic observations] --> E[Event bus]
  E --> D[ID deduplication]
  D --> W[Online statistics]
  W --> O[Aggregate stdout]
  T[Injectable clock] --> B[Bounded FIFO token bucket]
```

The bucket is tested independently; the instant synthetic demo does not claim to benchmark throttled throughput.

## Run

Node 22 or newer; audited with Node 24.12.0. No installation or network access is needed.

```sh
npm test
npm run demo
```

12 public tests pass. The synthetic demonstration emits 1,100 events representing 1,000 unique observations and reports their mean/sample variance. These are artificial sensor values, not prices, P&L, returns or evidence of trading performance.

The separate private project had **94 existing tests pass across seven files**, plus a TypeScript check. Both were re-executed successfully in phase 2. Those tests are not included here, do not establish trading safety, and must not be counted as this candidate's public tests. No trading runtime, collector, execution engine or financial operation was started.

## Engineering decisions

A Map of listener Sets provides event routing; dispatch snapshots make listener mutation deterministic. Error handling accepts thenables, not only native Promise instances; observer failures cannot crash the dispatcher. Emission is fire-and-forget: it offers no durable delivery, replay, backpressure or cross-process ordering.

The bucket refills from monotonic elapsed time, caps accumulated tokens and has one pending timer. FIFO uses an array: dequeue is O(queue length), acceptable for the bounded demonstration but a ring buffer would suit a large queue. Closing rejects all pending acquisitions and cancels its timer. It has no per-item cancellation or distributed coordination.

Welford updates count, mean and squared-deviation accumulator in O(1) space and time; sample variance divides by n−1. Empty/single-observation uncertainty is explicit. Floating-point accumulation remains approximate. The synthetic deduplication Set is bounded by the fixed demo input, not a production retention system.

## Provenance and release gate

See [reviewed extraction](docs/EXTRACTION_REVIEW.md) for included/excluded responsibilities and [validation](docs/VALIDATION.md) for evidence. Generic adaptations still require ownership/license confirmation. No private Git history is included; this candidate must have its own reviewed source-only history if approved. `private: true` also blocks accidental npm publication. No license or GitHub publication is authorized by this preparation.
