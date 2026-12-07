# Independent candidate: content review

| Existing private component reviewed | Public treatment | Reason |
| --- | --- | --- |
| Generic event-dispatch infrastructure | Adapted into `src/eventBus.mjs` | Removed domain event imports, singleton and payload logging; injected error observer; safe thenables and reentrancy tests |
| Generic token-bucket limiter | Adapted into `src/tokenBucket.mjs` | Removed application coupling; added finite limits, one timer, bounded queue, injected clock and shutdown |
| Domain mathematical helpers | Excluded in full | Mixed with proprietary scoring and decision logic; no coefficients/formulas transferred |
| Ingestion/feed clients and schemas | Excluded | Operational endpoints and domain assumptions are outside the public scope |
| Strategy, execution, position/risk management | Excluded | Proprietary behavior and financial execution are not appropriate for this candidate |
| Databases, reports, configurations and logs | Excluded | May reveal personal or operational information |
| Private test suite and Git history | Excluded | 94-test evidence is summarized only; test fixtures can expose domain logic |
| Online statistics and synthetic sensor demo | Newly authored in phase 2 | Demonstrates generic statistics and deterministic processing without claiming an existing proprietary algorithm |

This is a selective adaptation, not a sanitized export of the whole bot. Full source review of the three included modules, demo and tests found no network client, environment access, private key, real account identifier or trading path. Public files contain no original business constants. No package metadata from the private project was sent to an advisory service in phase 2.

Ownership is not proven by genericity or secret scanning. Publication remains blocked until the owner approves the exact manifest and confirms rights to the adapted infrastructure. The independent candidate has no financial functions and is not a recommendation to operate a trading system.
