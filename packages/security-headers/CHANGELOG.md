# @knead-js/security-headers

## 0.7.0

### Patch Changes

- Updated dependencies [7ca86cd]
  - @knead-js/core@0.7.0
  - @knead-js/http@0.7.0

## 0.6.0

### Patch Changes

- 1175350: Middleware audit fixes. `RateLimitGuard` on a GraphQL resolver now calls every key function (the module `key` and a `@RateLimit({ key })`) with the HTTP `Ctx` (`ctx.http`), as `KeyFn` is typed and as the documentation says; before, only the default key did, so a custom key that read `ctx.req` threw and one that read `ctx.ip` or `ctx.state` collapsed every caller into one bucket. This changes behaviour if a key function relied on receiving the `ResolverCtx`: read the request from the `Ctx` it is given, and store what it reads on `ctx.http.state`. `validateCorsOptions()` (and so `CorsModule.forRoot()`) now throws a `CorsConfigError` for `methods`, `allowedHeaders` or `exposedHeaders` that are not arrays of HTTP tokens, instead of a `TypeError` at construction or a 500 on every request. `SecurityHeadersMiddleware` validates each controller route's `@SecurityHeaders()` override merged over the module options when it is created, so a route `preload` over a module `maxAge` under one year (or a route `includeSubDomains: false` under a module `preload`) fails startup instead of sending an invalid HSTS header. Jobs on a `multi: true` class provider are now a `ScheduleConfigError` at bootstrap instead of being skipped silently.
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

- 141cdf4: Review fixes:
  
  - `@knead-js/security-headers`: a `script-src` (or `style-src`) set to `true` gets the CSP nonce
    alone instead of inheriting the `default-src` sources.
  - `@knead-js/casl`: `validateGrant()` no longer approves a pair the user is denied by a later
    unconditional `cannot`; a method's `@Can()` now overrides its controller's `@SkipAbility()`
    (it failed open), while `@SkipAbility()` still wins on the same method or controller.
  - `@knead-js/prisma`: `withRollback()` rejects with the rollback-only `KneadError` when an inner
    `@Transactional()` call failed, even if the test function caught it, as the owning run does in
    production.
  - `@knead-js/core`: exports `errorText()` and `isPlainObject()`, now shared by
    `@knead-js/logging` and `@knead-js/prisma/http`; `redactValue()` prints an Error whose `stack`
    is not a string as `Name: message` instead of `[unloggable value: …]`.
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
- bebabd2: Add `DeferredLogger` and `WarnLogger` to `@knead-js/core`: warnings of an object built outside dependency injection are held until a module attaches the application's logger. `RedisStore` uses it, and `RedisLockStore` now does too: its plaintext-connection warning goes to the scheduler's logger (the `logger` option or the application's `LOGGER`) through the new optional `ScheduleLockStore.setLogger()`, which `ScheduleModule` calls at startup, instead of always to a `ConsoleLogger`. Security headers place CSP nonces structurally instead of through a line-feed placeholder, and transient tracking uses scoped counters instead of a mutable `bootstrapping` flag and a stack scan.
- d35aafe: Add `sendRedisCommand()` to `@knead-js/core` (the connect-then-send-with-timeout step that `RedisStore` and `RedisLockStore` now share) and `isHeaderValue()` to `@knead-js/http`. GraphQL's `cacheControl` option is now validated with `isHeaderValue()`, so a value with a leading or trailing line feed is rejected at bootstrap like any other CR or LF. Internal simplifications: the route compiler adds the default `Cache-Control` once per handler, security headers send their prebuilt list as is when there is no nonce, and a cron job builds its timezone formatter only when it is first needed.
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

### Patch Changes

- f779f8a: Every header-valued option (`referrerPolicy`, `crossOriginOpenerPolicy`, `crossOriginResourcePolicy`, `xContentTypeOptions`, `xFrameOptions`, `xDnsPrefetchControl`, `permissionsPolicy`, `xPermittedCrossDomainPolicies`) must be a string without control characters other than tab, checked at startup. Only `permissionsPolicy` was checked before, so a line break in another value passed validation and then failed every response with a 500.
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

- aec5edd: Initial release of the Knead framework: DI and modules, HTTP(S) with schema-typed REST controllers, CORS, rate limiting, security headers, HTML sanitization and testing utilities.
- 690f12a: The framework formerly called hpmws is now Knead, and the packages are published as `@knead-js/*` (formerly `@hpmws/*`), from the renamed repository `quinnjr/knead`. There are no deprecated aliases:
  
  - `HpmwsFactory` is now `KneadFactory`, and `HpmwsError` is now `KneadError`.
  - Every `hpmws:` string namespace is now `knead:`: the metadata keys and symbol descriptions (`knead:module`, `knead:controller`, `knead:graphql:type`, …), the copy-guard symbols `Symbol.for('knead.core')` and `Symbol.for('knead.core.duplicateWarned')`, and the `ConsoleLogger` names (`knead:graphql`, `knead:rate-limit`; the default prefix is `[knead]`).
  - The default Redis prefixes change: `RedisPubSub` channels use `knead:gql:` and `RedisStore` keys use `knead:rl:`. Update Redis ACLs that restrict keys or channels to the old prefix (for example `~knead:rl:*`).
  - `RedisPubSub` derives its AES-256-GCM key with the HKDF label `knead:redis-pubsub:aes-256-gcm`, so instances on different versions cannot read each other's encrypted payloads.
  - The Standard Schema `vendor` of `@knead-js/sanitize` schemas is `knead`.
- 60dac85: Publish under the `@knead-js` npm scope (`@knead` was not available). Package imports change from `@knead/<name>` to `@knead-js/<name>`; the framework is still called Knead, and class names (`KneadFactory`, `KneadError`) and the `knead:` metadata, Redis and logger namespaces are unchanged.
- 0f476dc: HSTS options are validated (integer `maxAge` ≥ 0; `preload` requires `includeSubDomains` and `maxAge` ≥ 31536000). New default headers: `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()` (`permissionsPolicy`) and `X-Permitted-Cross-Domain-Policies: none` (`xPermittedCrossDomainPolicies`).

### Patch Changes

- 2fd4926: Every package requires Bun `>=1.4.3` (`engines.bun`), which fixes CVE-2026-48618 (TLS hostname matching, including `Bun.RedisClient`), bare-LF chunked request smuggling and other server bugs. `listen()` logs a one-time warning on older Bun versions; `checkBunVersion()`, `compareVersions()` and `MIN_BUN_VERSION` are exported from `@knead-js/http`.
- 2fd4926: A one-time warning is logged when HSTS is on with `0 < maxAge < 15552000` (under 180 days).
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
