# @knead-js/testing

## 0.7.0

### Minor Changes

- 7ca86cd: GraphQL over SSE. The GraphQL endpoint now also speaks the
  [graphql-sse](https://github.com/enisdenjo/graphql-sse) protocol (distinct connections mode), on by
  default: a `POST` or `GET` whose `Accept` prefers `text/event-stream` strictly over JSON gets an
  event stream, with each subscription result as a `next` event and then `complete`, and a query or
  mutation as one `next` and `complete`. Clients that send `*/*` or prefer JSON are unaffected.
  
  - **Opting out.** `subscriptions.sse: false` keeps subscriptions on WebSocket only;
    `subscriptions: false` turns off both transports. `subscriptions.sse.keepAliveInterval` sets the
    keep-alive comment interval; by default it is half of `listen({ idleTimeout })`, at most the new
    `SSE_MAX_KEEP_ALIVE` (8000 ms, also the interval with `idleTimeout: 0`).
    An explicit interval above half a non-zero `idleTimeout` makes `listen()` throw
    `HttpConfigError`, and an `idleTimeout` of 1 to 4 s logs a warning, when the schema has a
    Subscription type.
  - **The same checks as WebSocket.** Route middleware and guards, the `context` factory, root,
    `authorize` and field guards, `recheckGuards`, filters, per-event state, topic rules, masking,
    the origin check (before the body or the CSRF header is read) and the CSRF header on `GET` all
    apply. Streams carry `cacheControl` and `X-Content-Type-Options: nosniff`, as JSON responses do.
    The document is parsed, checked and validated once, by one executor call (the app's `onParse`
    first, the pre-execution hooks once per request), so a document that fails a limit or validation
    never takes a slot or runs `onConnect`. A query or mutation over SSE runs the `context` factory
    only then, after parsing and validation (the JSON path still runs it first). `onConnect` runs once per SSE
    subscription request with `params` `{}`: an `onConnect` that reads only `connectionParams`
    refuses SSE subscriptions with `403`, so authenticate SSE clients from headers or cookies.
  - **Shared limits and revocation.** An open SSE subscription stream holds one of the
    `listen({ websocket })` connection slots shared with sockets (`429` per IP, `503` in total),
    taken before the `context` factory and `onConnect` run and returned only once they settle, even
    if the client aborts first; a request already aborted runs neither. A pending `onConnect` is
    bounded by `subscriptions.connectionInitTimeout` (default 3000 ms), past which the request
    answers `503` and a warning is logged (over WebSocket too), since the slot stays held until it
    settles. `GraphQLSubscriptions.closeWhere`, `maxConnectionLifetime` and shutdown end
    streams without `complete`; `closeWhere` counts the streams it ended. Both transports share one
    handshake and one deferred-revocation cap policy, so a stream ended at the
    `maxPendingRevocations` cap is counted as a socket closed there is (only when the predicate
    matches its empty context). A `subscription` on a schema without a Subscription type is refused
    as over JSON (`400` over `POST`, `405` over `GET`), without running `onConnect`. The rejection
    message for a subscription over JSON now names SSE when it is on and the schema has a
    Subscription type. The context factory and
    `onConnect` failure logs name the transport (`... rejecting the WebSocket connection`).
  - **WebSocket slot change.** A subscription socket that closes while its `context` factory or
    `onConnect` is pending now keeps its connection slot until they settle (it used to return it at
    once, so connect-and-close cycles could pile up pending `onConnect` calls past
    `maxConnectionsPerIp`), and `onConnect` is skipped when the socket closed during the factory.
  - **WebSocket `onConnect` timeout (can close sockets in existing apps).** A subscription socket
    whose `onConnect` is still pending `subscriptions.connectionInitTimeout` (default 3000 ms) after
    `connection_init` is now closed with `4408` (`Connection initialization timeout`, from Leaven,
    which now bounds `onConnect` and ignores a late result). An
    existing app whose `onConnect` takes longer than that must raise `connectionInitTimeout`.
  - **`allowedOrigins` is validated at bootstrap whatever the schema.** SSE checks queries and
    mutations against `subscriptions.allowedOrigins`, so a value that is not `'*'` or an array of
    exact origins is an `HttpConfigError` from `GraphQLModule.forRoot()` even without a Subscription
    type. `ResolvedGraphQLOptions` gains `sse` (`false`, or `{ keepAliveInterval }`, undefined
    when the app set none) and the normalized `allowedOrigins`.
  - **Request errors are JSON.** An operation rejected before any resolver ran is answered as JSON
    at `400` (`500` for `INTERNAL_SERVER_ERROR`); anything after execution started is streamed, so a
    retrying client never runs a mutation twice. `GraphQLRuntime.executor` is the newly exported
    `GraphQLExecutor` type, which gains `isRequestError(response)`.
  - **Leaven upgrade.** `@leaven-graphql/core` 0.4.1, `@leaven-graphql/ws` 0.3.2 and the new
    `@leaven-graphql/sse` 0.4.1, pinned exactly.
  
  `@knead-js/http`: `app.close()` ends open streaming responses that hold a connection slot before
  it waits for in-flight requests. The new framework-internal `StreamRegistry` (provided by
  `HttpCoreModule`, used by GraphQL SSE; injectable by application code, like `WsRegistry`, but not
  meant for it) holds those streams, sharing the WebSocket connection slots,
  and checks stream keep-alives against the HTTP idle timeout; `WsRegistry` gains an internal slot
  hold for pending connection work. The new
  `normalizeAllowedOrigins(subject, origins)` validates and normalizes an `allowedOrigins` option as
  `WsRegistry.register()` does, and `register()` now reports a non-array `allowedOrigins` by name.
  
  `@knead-js/testing`: `TestApp.subscribeSse(query, options)` subscribes over graphql-sse and returns
  the same iterator as `graphqlSubscribe()` (a response that is not `200` `text/event-stream`
  rejects naming its status, content type and body); `readSse(res)` and `SseEvent` parse a raw
  `text/event-stream` response.

### Patch Changes

- Updated dependencies [7ca86cd]
  - @knead-js/core@0.7.0
  - @knead-js/http@0.7.0

## 0.6.0

### Patch Changes

- Updated dependencies [1175350]
- Updated dependencies [1175350]
  - @knead-js/core@0.6.0
  - @knead-js/http@0.6.0

## 0.5.0

### Minor Changes

- 151bf6c: **Breaking:** `@Injectable()` is now required on every class the container constructs as a
  provider, whether listed in `providers` or used through `useClass` (including testing overrides).
  An unmarked class is a `ProviderConfigError` at bootstrap naming the class and module. Value,
  factory and alias providers, and guard, middleware and filter classes, need no decorator.
  `@Controller()`, `@Resolver()` and `@Catch()` mark their classes. New `markInjectable(metadata)`
  lets other class decorators do the same; `normalizeProvider()` takes an optional `owner` for its
  error messages.

### Patch Changes

- Updated dependencies [151bf6c]
  - @knead-js/core@0.5.0
  - @knead-js/http@0.5.0

## 0.4.0

### Patch Changes

- 141cdf4: WebSocket, proxy and testing fixes from the code review:
  
  - `trustProxy` CIDRs need a prefix of 1 to 3 decimal digits: `10.0.0.0/` (which `Number('')` read as `/0`, trusting every address), `/0x8`, `/ 8`, `/1e1` and `10.0.0.0/8/x` are now `HttpConfigError`s, as are non-string entries.
  - An upgrade whose guards took over 30 seconds returns its connection slot when its socket never opens, instead of holding it forever.
  - An endpoint `open()` that throws closes the socket with `1011` instead of leaving it open.
  - `message`, `close` and `drain` run only for sockets whose `open` ran (not for sockets revoked while upgrading or closed with `1013`).
  - `allowedOrigins` entries must be exact origins (`scheme://host[:port]`): paths, trailing slashes, default ports and wildcards are rejected at `register()`.
  - `maxConnectionLifetime` above `2 ** 31 - 1` and `idleTimeout` above 960 are rejected instead of closing every socket at once or wrapping around.
  - `HttpException` titles fall back to `node:http`'s reason phrases (`502 Bad Gateway`, `504 Gateway Timeout`, ...) before `'Error'`.
  - `TestApp.request()` and `graphqlSubscribe()` require paths starting with `/` and always target the test server (`'//host/x'` no longer goes to another host).
  - `graphqlSubscribe()` iterators reject on an abnormal close (any code but 1000) or a non-JSON frame instead of ending quietly or hanging.
- Updated dependencies [141cdf4]
- Updated dependencies [141cdf4]
- Updated dependencies [141cdf4]
- Updated dependencies [141cdf4]
- Updated dependencies [141cdf4]
  - @knead-js/core@0.4.0
  - @knead-js/http@0.4.0

## 0.3.0

### Patch Changes

- 404aa0d: Fix conformance gaps found by a project-wide audit:
  
  - `redactValue` no longer returns a `Headers`, `Map` or other entries-like object unredacted at the depth limit or inside a cycle, and now redacts non-`Error` causes and `AggregateError.errors` deeper in a cause chain.
  - `JsonLogger` in development no longer hangs on an error that contains itself, and nested errors share the depth limit (at most 100 detailed errors per record).
  - Transients resolved after startup are no longer tracked for lifecycle hooks (an unbounded leak).
  - WebSocket endpoints are reachable behind a covering `/:param` or wildcard GET route; an explicit `undefined` no longer overrides WebSocket defaults; upgrade slots of sockets that never open are released.
  - CORS origin predicates, GraphQL `refreshContext` and revocation checks fail closed on non-`true`/non-object results.
  - More options are validated at startup instead of failing per request: route `status`, `defaultCacheControl`, security-header and CSP values Bun cannot send, CORS `origin`, rate-limit `store`/`key`/`middleware`, `sweepIntervalMs`, GraphQL `cacheControl`/CSRF headers/timeouts, sanitize preset names, `PrismaModule.forRootAsync` and `TransactionHost.run` `isolationLevel`.
  - The rate-limit Redis store's own client no longer queues commands while Redis is unreachable; the scheduler logs through the application `LOGGER`; cron jobs no longer re-fire during a DST fall-back hour; cron patterns are capped at 1024 characters.
  - Per-request work is cached (CORS and security headers, playground pages, interface resolution, route 405 lookup), and packages gain npm keywords, homepages and Bun-oriented descriptions.
- Updated dependencies [404aa0d]
- Updated dependencies [bebabd2]
- Updated dependencies [d35aafe]
  - @knead-js/core@0.3.0
  - @knead-js/http@0.3.0

## 0.2.1

### Patch Changes

- @knead-js/core@0.2.1
  - @knead-js/http@0.2.1

## 0.2.0

### Minor Changes

- 5296955: `Test.createModule(...).compile()` passes its logger to `KneadFactory.create` as before, which now replaces every module's `LOGGER`: `mod.logs` captures entries from modules with their own `LOGGER` provider and from a global module such as `LoggingModule`, instead of only those using the default logger.

### Patch Changes

- Updated dependencies [f779f8a]
- Updated dependencies [5296955]
- Updated dependencies [f779f8a]
- Updated dependencies [7b77d69]
- Updated dependencies [5296955]
- Updated dependencies [82ce070]
- Updated dependencies [871883c]
  - @knead-js/core@0.2.0
  - @knead-js/http@0.2.0

## 0.1.0

### Minor Changes

- 0f476dc: Add `@knead-js/graphql`: code-first GraphQL on Leaven with compile-time checked field types, DI resolvers, DataLoader batching, guards, error mapping, CSRF-safe HTTP transport, a hashed-CSP playground, and graphql-transport-ws subscriptions with in-memory or Redis pub/sub. `@knead-js/core` adds the `MODULES` injection token, and `@knead-js/testing` adds `app.graphql()` and `app.graphqlSubscribe()`.
- aec5edd: Initial release of the Knead framework: DI and modules, HTTP(S) with schema-typed REST controllers, CORS, rate limiting, security headers, HTML sanitization and testing utilities.
- 690f12a: The framework formerly called hpmws is now Knead, and the packages are published as `@knead-js/*` (formerly `@hpmws/*`), from the renamed repository `quinnjr/knead`. There are no deprecated aliases:
  
  - `HpmwsFactory` is now `KneadFactory`, and `HpmwsError` is now `KneadError`.
  - Every `hpmws:` string namespace is now `knead:`: the metadata keys and symbol descriptions (`knead:module`, `knead:controller`, `knead:graphql:type`, …), the copy-guard symbols `Symbol.for('knead.core')` and `Symbol.for('knead.core.duplicateWarned')`, and the `ConsoleLogger` names (`knead:graphql`, `knead:rate-limit`; the default prefix is `[knead]`).
  - The default Redis prefixes change: `RedisPubSub` channels use `knead:gql:` and `RedisStore` keys use `knead:rl:`. Update Redis ACLs that restrict keys or channels to the old prefix (for example `~knead:rl:*`).
  - `RedisPubSub` derives its AES-256-GCM key with the HKDF label `knead:redis-pubsub:aes-256-gcm`, so instances on different versions cannot read each other's encrypted payloads.
  - The Standard Schema `vendor` of `@knead-js/sanitize` schemas is `knead`.
- 60dac85: Publish under the `@knead-js` npm scope (`@knead` was not available). Package imports change from `@knead/<name>` to `@knead-js/<name>`; the framework is still called Knead, and class names (`KneadFactory`, `KneadError`) and the `knead:` metadata, Redis and logger namespaces are unchanged.

### Patch Changes

- 2fd4926: Every package requires Bun `>=1.4.3` (`engines.bun`), which fixes CVE-2026-48618 (TLS hostname matching, including `Bun.RedisClient`), bare-LF chunked request smuggling and other server bugs. `listen()` logs a one-time warning on older Bun versions; `checkBunVersion()`, `compareVersions()` and `MIN_BUN_VERSION` are exported from `@knead-js/http`.
- 2fd4926: Docs: the TLS floor is Bun's (BoringSSL) default, and `TestRequestInit.tls.rejectUnauthorized: false` is for tests only.
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [0f476dc]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [0f476dc]
- Updated dependencies [0f476dc]
- Updated dependencies [2fd4926]
- Updated dependencies [0f476dc]
- Updated dependencies [0f476dc]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [0f476dc]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [0f476dc]
- Updated dependencies [0f476dc]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [0f476dc]
- Updated dependencies [0f476dc]
- Updated dependencies [0f476dc]
- Updated dependencies [2fd4926]
- Updated dependencies [0f476dc]
- Updated dependencies [2fd4926]
- Updated dependencies [0f476dc]
- Updated dependencies [0f476dc]
- Updated dependencies [2fd4926]
- Updated dependencies [0f476dc]
- Updated dependencies [2fd4926]
- Updated dependencies [0f476dc]
- Updated dependencies [0f476dc]
- Updated dependencies [2fd4926]
- Updated dependencies [0f476dc]
- Updated dependencies [0f476dc]
- Updated dependencies [0f476dc]
- Updated dependencies [0f476dc]
- Updated dependencies [aec5edd]
- Updated dependencies [2fd4926]
- Updated dependencies [0f476dc]
- Updated dependencies [690f12a]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [60dac85]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
- Updated dependencies [2fd4926]
  - @knead-js/http@0.1.0
  - @knead-js/core@0.1.0
