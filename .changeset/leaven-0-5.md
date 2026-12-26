---
'@knead-js/graphql': minor
---

Upgrade Leaven to 0.5 (`@leaven-graphql/core` and `sse` 0.5.0, `errors` and `ws` 0.4.0).

- **A failing document cache no longer fails requests.** With a custom `cache` (Redis, for example), a
  failed read used to answer `INTERNAL_SERVER_ERROR` (HTTP 500 over SSE). It now counts as a cache
  miss: the document is parsed and the operation runs.
- Every document-cache failure, read or write, is now logged through `LOGGER` as
  `GraphQL document cache failed`, redacted as other internal errors are, and still passed to
  `hooks.onCacheError`.
- A mutation sent to an app without a Mutation type is now a request error (`BAD_USER_INPUT`), as other
  client mistakes are. An operation type the transport does not carry is still a 400 or 405.
- **The `graphql` peer dependency is now `^16.15.0`.** graphql-js 16.15 gives validation a fixed work
  budget: a document that repeats one field about 700 times or more in one selection set is refused
  with `Validation aborted.` (`VALIDATION_ERROR`), even below `maxFields`.
