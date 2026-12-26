import { afterEach, describe, expect, test } from 'bun:test';
import { Module } from '@knead-js/core';
import { Int, Query, Resolver, Subscription } from '../src/index.js';
import { type Started, startGraphQL } from './helpers.js';

@Resolver()
class R {
  @Query(() => Int) n() {
    return 1;
  }
  @Subscription(() => Int, { topic: 't' }) t() {}
}

@Module({ providers: [R] })
class M {}

const SECRET = 'redis://admin:pw@cache ECONNREFUSED';

/** A cached document that throws once Leaven's pipeline reads it. */
const corrupt = {
  kind: 'Document',
  get definitions(): never {
    throw new Error(SECRET);
  },
};

/**
 * A custom document cache that serves the corrupt document to the executor. `get` misses: Leaven's
 * WebSocket handler reads the operation type through it before it calls the executor.
 */
const corruptCache = {
  get: () => undefined,
  set: () => {},
  getWithValidation: () => ({ document: corrupt }),
  setValidation: () => {},
  setWithValidation: () => {},
  has: () => false,
  delete: () => false,
  clear: () => {},
  getStats: () => ({ size: 0, maxSize: 0, hits: 0, misses: 0, hitRate: 0 }),
} as never;

let s: Started | undefined;
afterEach(async () => {
  await s?.mod.close();
  s = undefined;
});

describe("Leaven's own INTERNAL_ERROR", () => {
  test('over HTTP it is masked INTERNAL_SERVER_ERROR, logged, and 500 for graphql-response+json', async () => {
    s = await startGraphQL([M], { cache: corruptCache });
    const res = await s.app.graphql('{ n }');
    expect(JSON.stringify(res)).not.toContain('admin:pw');
    expect(res.errors?.[0]).toMatchObject({
      message: 'Internal server error',
      extensions: { code: 'INTERNAL_SERVER_ERROR' },
    });
    expect(
      s.mod.logs.some(
        (e) => e.level === 'error' && e.message.includes('ECONNREFUSED') && e.meta.length === 0,
      ),
    ).toBe(true);
    const strict = await s.app.graphql('{ n }', {
      headers: { accept: 'application/graphql-response+json' },
    });
    expect(strict.status).toBe(500);
  });

  test('over WebSocket it is masked too', async () => {
    s = await startGraphQL([M], { cache: corruptCache });
    const sub = await s.app.graphqlSubscribe('subscription { t }');
    const first = await sub.next();
    expect(JSON.stringify(first.value)).not.toContain('admin:pw');
    expect(first.value?.errors?.[0]?.message).toBe('Internal server error');
    await sub.close();
  });

  test('maskErrors: false shows the message but still relabels the code', async () => {
    s = await startGraphQL([M], { cache: corruptCache, maskErrors: false });
    const res = await s.app.graphql('{ n }');
    expect(res.errors?.[0]).toMatchObject({
      message: SECRET,
      extensions: { code: 'INTERNAL_SERVER_ERROR' },
    });
  });
});

describe('a document cache whose reads and writes fail, as a broken Redis cache would', () => {
  const fail = () => {
    throw new Error(SECRET);
  };
  const failingCache = {
    ...(corruptCache as object),
    get: fail,
    getWithValidation: fail,
    setValidation: fail,
    setWithValidation: fail,
  } as never;

  test('requests still succeed, and every failure is logged redacted and reported', async () => {
    const reported: string[] = [];
    s = await startGraphQL([M], {
      cache: failingCache,
      hooks: { onCacheError: (error) => void reported.push(error.message) },
    });
    const res = await s.app.graphql('{ n }');
    expect(res.errors).toBeUndefined();
    expect(res.data).toEqual({ n: 1 });
    const failures = s.mod.logs.filter((e) => e.message.includes('GraphQL document cache failed'));
    expect(failures.length).toBeGreaterThanOrEqual(2);
    expect(failures.every((e) => e.level === 'error')).toBe(true);
    expect(JSON.stringify(failures)).toContain('ECONNREFUSED');
    expect(JSON.stringify(failures)).not.toContain('admin:pw');
    expect(reported).toHaveLength(failures.length);
  });

  test('an onCacheError hook that throws does not fail the request', async () => {
    s = await startGraphQL([M], { cache: failingCache, hooks: { onCacheError: fail } });
    const res = await s.app.graphql('{ n }');
    expect(res.data).toEqual({ n: 1 });
  });
});
