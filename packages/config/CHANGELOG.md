# @knead-js/config

## 0.7.0

### Patch Changes

- e374ef9: Dependency updates.
  
  - `@knead-js/sanitize` moves its pinned `sanitize-html` from 2.18.1 to 2.19.0 (with `domutils` 4.1),
    which fixes several published sanitizer bypasses and quadratic-time advisories. sanitize-html now
    stops parsing input with more than 1000 elements open at once and discards the rest.
  - `@knead-js/casl` moves its pinned `@casl/ability` from 7.0.2 to 7.1.4.
- Updated dependencies
  - @knead-js/core@0.7.0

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
- Updated dependencies [1175350]
  - @knead-js/core@0.6.0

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

## 0.4.0

### Patch Changes

- Updated dependencies [141cdf4]
- Updated dependencies [141cdf4]
- Updated dependencies [141cdf4]
  - @knead-js/core@0.4.0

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

## 0.2.1

### Patch Changes

- @knead-js/core@0.2.1

## 0.2.0

### Minor Changes

- 18e700e: New @knead-js/config package: typed, validated configuration from environment variables, async loaders and code.

### Patch Changes

- Updated dependencies [f779f8a]
- Updated dependencies [7b77d69]
- Updated dependencies [5296955]
- Updated dependencies [82ce070]
  - @knead-js/core@0.2.0
