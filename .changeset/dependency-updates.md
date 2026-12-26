---
'@knead-js/casl': patch
'@knead-js/config': patch
'@knead-js/graphql': patch
'@knead-js/sanitize': patch
---

Dependency updates.

- `@knead-js/sanitize` moves its pinned `sanitize-html` from 2.18.1 to 2.19.0 (with `domutils` 4.1),
  which fixes several published sanitizer bypasses and quadratic-time advisories. sanitize-html now
  stops parsing input with more than 1000 elements open at once and discards the rest.
- `@knead-js/casl` moves its pinned `@casl/ability` from 7.0.2 to 7.1.4.
