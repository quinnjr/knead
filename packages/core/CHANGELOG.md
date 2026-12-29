# @knead-js/core

## 0.7.0

## 0.6.0

### Patch Changes

- 1175350: Audit fixes for core, config and logging:
  
  - core: re-exporting modules that contribute to a multi token now collects every contribution
    (the module's own first, then each re-exported module in import order) instead of keeping only
    one module's. When two re-exported modules export the same ordinary token, the first in import
    order wins.
  - core: a malformed provider (`provide` or `useExisting` that is not a class or an
    `InjectionToken`, a `useClass` that is not a class, a `useFactory` that is not a function) is a
    `ProviderConfigError` when the module graph is built, with a circular-import hint for
    `undefined`, instead of a later `TypeError` or a silently registered provider.
  - core: `ApplicationContext.create()` rejects a `development` option that is not a boolean
    (`KneadError`), and `logError()` writes full error detail only when `development === true`.
  - core: `ApplicationContext.modules` is the same frozen array as the `MODULES` token.
  - config: `Config` no longer throws at boot on a typed array, `Buffer` or `ArrayBuffer` value
    (their bytes stay mutable), and it freezes objects under symbol keys too.
  - logging: `JsonLogger` and `LoggingModule.forRoot()` reject a `development` option that is not a
    boolean (`LoggingConfigError`). `childLogger()` over any logger redacts the fields once and drops
    the reserved keys, and uses one error message for invalid fields whatever the logger.

## 0.5.0

### Minor Changes

- 151bf6c: **Breaking:** `@Injectable()` is now required on every class the container constructs as a
  provider, whether listed in `providers` or used through `useClass` (including testing overrides).
  An unmarked class is a `ProviderConfigError` at bootstrap naming the class and module. Value,
  factory and alias providers, and guard, middleware and filter classes, need no decorator.
  `@Controller()`, `@Resolver()` and `@Catch()` mark their classes. New `markInjectable(metadata)`
  lets other class decorators do the same; `normalizeProvider()` takes an optional `owner` for its
  error messages.

## 0.4.0

### Minor Changes

- 141cdf4: Core review fixes. `redactValue()` now redacts URLs (their userinfo), `Request`/`Response` objects (method or status, url, headers), objects whose `toJSON()` returns a string, and the own properties of other class instances, with a 20000-node budget per call. `redactCredentials()` uses one normalized key vocabulary for `key=value` pairs and object keys (adding `credential`, `sessionid`, `privatekey`, `api-key`/`x-api-key`, `AccessKey`, `SharedAccessKey`, `pass`, `passphrase`, `jwt` and `sig`). It also redacts JSON- and YAML-shaped `key: value` pairs, quoted values up to their closing quote, `Authorization:`/`Cookie:` header line values whatever their scheme, and URL userinfo after a scheme that starts with a non-letter or runs past 32 characters. The injector stops tracking the transients of a construction that is retried after an async dependency settles. Once `close()` has begun during `initializeLate()`, no further startup hook starts, and an instance whose `onModuleInit` finishes afterwards gets its shutdown hooks. When the cleanup after a failed startup hook also fails, its error is kept as `shutdownError` on the original error. Async factory overrides of `LOGGER`/`DEVELOPMENT` are awaited, and on `resolveOrConstruct()` they raise `ProviderConfigError`. Invalid provider scopes are rejected, and a module's own provider wins over a re-exported child's. `DeferredLogger.attach()` delivers every held warning even when one `warn` throws. `sendRedisCommand()` validates `timeoutMs` and passes `send` a `RedisDeadline`, so `RedisStore` never sends its `EVAL` fallback after the timeout. The new `ownedRedisClientOptions()` is used by both Redis stores; `RedisLockStore`'s own client now has a `connectionTimeout`, and a supplied client is no longer connected by the store.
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
- 141cdf4: Review fixes for scheduling, rate limiting and CORS.
  
  - **core:** new `parseDuration(value, { label, error })`, `Duration`, `ParseDurationOptions` and
    `MAX_DURATION_MS`, the duration parser `@knead-js/schedule` and `@knead-js/rate-limit` now share
    (their own `parseDuration` exports are unchanged).
  - **schedule:** a cron job armed during the second occurrence of a repeated (fall-back) hour now
    skips the rest of that hour, as an instance running through it does, so a `lock: true` job can
    no longer run twice across replicas. An `AbortSignal` listener on a job's `signal` can no longer
    add, resume or arm a job while the scheduler shuts down.
  - **rate-limit:** a store outage logs the first failure, then at most one line every 10 seconds
    with the count of failures not logged, then one line on recovery, instead of one warning per
    request. A `RateLimitGuard` check without `@RateLimit()` counts once per HTTP request, so a
    guarded nested GraphQL field no longer consumes one token per resolved item.
  - **cors:** a string origin that can never equal a browser's `Origin` header (a trailing slash,
    uppercase, a path, a default port) is a `CorsConfigError` naming the canonical form, and a
    non-boolean `credentials` is rejected.

## 0.3.0

### Minor Changes

- bebabd2: Add `DeferredLogger` and `WarnLogger` to `@knead-js/core`: warnings of an object built outside dependency injection are held until a module attaches the application's logger. `RedisStore` uses it, and `RedisLockStore` now does too: its plaintext-connection warning goes to the scheduler's logger (the `logger` option or the application's `LOGGER`) through the new optional `ScheduleLockStore.setLogger()`, which `ScheduleModule` calls at startup, instead of always to a `ConsoleLogger`. Security headers place CSP nonces structurally instead of through a line-feed placeholder, and transient tracking uses scoped counters instead of a mutable `bootstrapping` flag and a stack scan.
- d35aafe: Add `sendRedisCommand()` to `@knead-js/core` (the connect-then-send-with-timeout step that `RedisStore` and `RedisLockStore` now share) and `isHeaderValue()` to `@knead-js/http`. GraphQL's `cacheControl` option is now validated with `isHeaderValue()`, so a value with a leading or trailing line feed is rejected at bootstrap like any other CR or LF. Internal simplifications: the route compiler adds the default `Cache-Control` once per handler, security headers send their prebuilt list as is when there is no nonce, and a cron job builds its timezone formatter only when it is first needed.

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

## 0.2.1

No changes in this release.

## 0.2.0

### Minor Changes

- 7b77d69: Add `@knead-js/prisma`: `PrismaModule.forRoot()` / `forRootAsync()` and `PrismaService`, which connects the Prisma 7 client at bootstrap and disconnects it on shutdown; `TransactionHost` and `@Transactional()` for ambient transactions (`required` and `requiresNew` propagation); `@knead-js/prisma/http` with `PrismaHttpModule`, `PrismaExceptionFilter` and `toHttpException`, mapping Prisma errors to problem responses without exposing their messages; and `@knead-js/prisma/testing` with `withRollback`. Register your client type through `PrismaClientRegistry` to type `PrismaService.db`.
  
  `@knead-js/core` now owns `LOGGER`, `Logger`, `ConsoleLogger`, `MemoryLogger`, `logError` and the `DEVELOPMENT` token, and `ApplicationContext.create` provides a default `LOGGER` and `DEVELOPMENT` and accepts `logger` and `development` options. `@knead-js/http` re-exports the same objects.
  
  `@knead-js/http` exception filters can now decline by returning `undefined`, so later filters and the default mapping still run, and `defaultErrorResponse` is exported. `ExceptionFilter.catch` is typed `Response | undefined | Promise<Response | undefined>` (was `Response | Promise<Response>`). Behaviour change: a filter that returns `undefined` used to be logged as "did not return a Response" and stop the chain with the default mapping; it now passes the error on to the next filter without logging. Other non-`Response` values are still logged and stop the chain.
  
  `HTTP_DEVELOPMENT` is now an alias of core's `DEVELOPMENT` (the same token object), so its description is `'DEVELOPMENT'` rather than `'HTTP_DEVELOPMENT'`; `NoProviderError` messages and other token names in error text change accordingly.
  
  `TransactionHost.run` marks a joined (`required`) transaction rollback-only when an inner run rejects: if the owning run then resolves, the transaction rolls back and the owning run rejects with a `KneadError` whose `cause` is the inner rejection.
- 82ce070: Add `@knead-js/schedule`: `@Cron`, `@Interval` and `@Timeout` jobs discovered on providers, an injectable `SchedulerRegistry` to add, pause, resume, trigger and remove jobs at runtime, graceful shutdown that waits for runs in progress, and optional `MemoryLockStore`/`RedisLockStore` locks so each cron firing runs on one instance. `parseIp`, `isLoopbackHostname`, `plaintextRedisHost`, `defaultRedisUrl` and the log redaction helpers (`redactCredentials`, `redactValue`, `summarizeError`, `logValue`) move to `@knead-js/core`; `@knead-js/http` still re-exports them.

### Patch Changes

- f779f8a: `ConsoleLogger` redacts credentials in its fallback output too. When formatting a log call failed (for example a non-string message from untyped code), the message was printed escaped but not redacted, so a URL password in it reached the console. A message that cannot be stringified is now printed as `[unloggable message]`.
  
  In development, `logError()` passes an error that needed redacting to the logger as an `Error` (its message redacted and its stack the redacted stack, causes and properties) instead of a string, so loggers format every error the same way: `JsonLogger` writes it under `err` like any other error rather than as a `meta` string.
- 5296955: `redactValue` (and so every logger) now treats any key containing a secret word as sensitive, whatever its case or separators (`db_password`, `userPassword`, `x-api-key`, `clientSecret`, `access_token`, `sessionId`); such keys keep number and boolean values. Credentials in object, Map and Error property keys are redacted, and an Error whose cause chain is longer than 16 is always printed redacted and truncated, never raw.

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
