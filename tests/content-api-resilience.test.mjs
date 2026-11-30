import assert from "node:assert/strict";
import test from "node:test";

import { createResilientContentReader } from "../src/lib/content-api/resilience.ts";

test("public copy falls back on CMS outage, without retry storms, then recovers", async () => {
  let now = 1_000;
  let queries = 0;
  let warnings = 0;
  let offline = true;
  const read = createResilientContentReader(async (_locale, key) => {
    queries += 1;
    if (offline) throw new Error("secret SQL error must not reach public response");
    return { key, title: "Published copy" };
  }, { now: () => now, cooldownMs: 15_000, reportFailure: () => { warnings += 1; } });

  assert.equal(await read("en", "home.hero"), null);
  assert.equal(warnings, 1);
  for (let n = 0; n < 20; n++) assert.equal(await read("en", "home.hero"), null);
  assert.equal(queries, 1);
  assert.equal(warnings, 1);
  now = 15_999;
  assert.equal(await read("tr", "home.meta"), null);
  assert.equal(queries, 1);
  offline = false;
  now = 16_000;
  assert.deepEqual(await read("en", "home.hero"), { key: "home.hero", title: "Published copy" });
  assert.equal(queries, 2);
  assert.equal(warnings, 1);
  assert.deepEqual(await read("tr", "home.meta"), { key: "home.meta", title: "Published copy" });
  assert.equal(queries, 3);
  offline = true;
  assert.equal(await read("en", "home.hero"), null);
  assert.equal(warnings, 2);
  assert.equal(queries, 4);
});

test("optional CMS disabled/missing overrides do not trigger retries or warnings", async () => {
  let count = 0;
  const read = createResilientContentReader(async () => null, { reportFailure: () => { count += 1; } });
  for (let i = 0; i < 5; i++) assert.equal(await read("en", "home.hero"), null);
  assert.equal(count, 0);
});

test("published read deadline includes connection acquisition and releases a late connection without querying", async () => {
  const { readPublishedContent } = await import("../src/lib/content-api/query.ts");
  let acquire, released = 0, queried = 0;
  const database = {
    execute: () => new Promise(() => {}),
    getConnection: () => new Promise((resolve) => { acquire = resolve; }),
  };
  const result = readPublishedContent(database, "en", "home.hero", 20);
  await assert.rejects(Promise.race([
    result,
    new Promise((_, reject) => setTimeout(() => reject(new Error("TEST_GUARD")), 300)),
  ]), /CMS_PUBLIC_READ_TIMEOUT/);
  acquire({
    execute: async () => { queried++; return [[], []]; },
    release: () => { released++; },
    destroy: () => assert.fail("Unused connection must be released"),
  });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(released, 1);
  assert.equal(queried, 0);
});

test("published read destroys the connection on a stalled query, never releases it back", async () => {
  const { readPublishedContent } = await import("../src/lib/content-api/query.ts");
  let destroyed = 0, released = 0, rejectQuery;
  const connection = {
    execute: () => new Promise((_, reject) => { rejectQuery = reject; }),
    destroy: () => { destroyed++; },
    release: () => { released++; },
  };
  const database = { execute: connection.execute, getConnection: async () => connection };
  await assert.rejects(Promise.race([
    readPublishedContent(database, "en", "home.hero", 20),
    new Promise((_, reject) => setTimeout(() => reject(new Error("TEST_GUARD")), 300)),
  ]), /CMS_PUBLIC_READ_TIMEOUT/);
  assert.equal(destroyed, 1);
  assert.equal(released, 0);
  rejectQuery(new Error("late driver error"));
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(released, 0);
});

test("a successful concurrent read does not clear a newer failure cooldown", async () => {
  let now = 1000, calls = 0, finish;
  const read = createResilientContentReader(async (_locale, key) => {
    calls++;
    if (key === "pending") return new Promise((resolve) => { finish = resolve; });
    if (key === "failure") throw new Error("synthetic outage");
    return { title: "Recovered" };
  }, { now: () => now });
  const pending = read("en", "pending");
  assert.equal(await read("en", "failure"), null);
  finish({ title: "Earlier read" });
  assert.deepEqual(await pending, { title: "Earlier read" });
  assert.equal(await read("en", "new"), null);
  assert.equal(calls, 2);
  now += 15_000;
  assert.deepEqual(await read("en", "new"), { title: "Recovered" });
  assert.equal(calls, 3);
});

test("admin preview times out queued acquisition and releases the late unused connection", async () => {
  const { readAdminContent } = await import("../src/lib/content-api/query.ts");
  let acquire, released = 0, queried = 0;
  const database = {
    execute: () => new Promise(() => {}),
    getConnection: () => new Promise((resolve) => { acquire = resolve; }),
  };
  await assert.rejects(Promise.race([
    readAdminContent(database, "en", "home.hero", 20),
    new Promise((_, reject) => setTimeout(() => reject(new Error("TEST_GUARD")), 300)),
  ]), /CMS_ADMIN_READ_TIMEOUT/);
  acquire({
    execute: async () => { queried++; return [[], []]; },
    release: () => { released++; },
    destroy: () => assert.fail("Late unused connection must be released"),
  });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(released, 1);
  assert.equal(queried, 0);
});

test("admin preview destroys a stalled first query and never starts the revision query after timeout", async () => {
  const { readAdminContent } = await import("../src/lib/content-api/query.ts");
  let finish, queried = 0, destroyed = 0, released = 0;
  const connection = {
    execute: () => {
      queried++;
      return new Promise((resolve) => { finish = resolve; });
    },
    destroy: () => { destroyed++; },
    release: () => { released++; },
  };
  const database = { execute: connection.execute, getConnection: async () => connection };
  await assert.rejects(Promise.race([
    readAdminContent(database, "en", "home.hero", 20),
    new Promise((_, reject) => setTimeout(() => reject(new Error("TEST_GUARD")), 300)),
  ]), /CMS_ADMIN_READ_TIMEOUT/);
  assert.equal(destroyed, 1);
  finish([[], []]);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(queried, 1);
  assert.equal(released, 0);
});

test("admin preview deadline covers both queries on one connection", async () => {
  const { readAdminContent } = await import("../src/lib/content-api/query.ts");
  let queried = 0, destroyed = 0, released = 0, rejectRevision;
  const connection = {
    execute: async () => {
      queried++;
      if (queried === 1) return [[], []];
      return new Promise((_, reject) => { rejectRevision = reject; });
    },
    destroy: () => { destroyed++; },
    release: () => { released++; },
  };
  const database = { execute: connection.execute, getConnection: async () => connection };
  await assert.rejects(Promise.race([
    readAdminContent(database, "en", "home.hero", 20),
    new Promise((_, reject) => setTimeout(() => reject(new Error("TEST_GUARD")), 300)),
  ]), /CMS_ADMIN_READ_TIMEOUT/);
  assert.equal(queried, 2);
  assert.equal(destroyed, 1);
  rejectRevision(new Error("late revision error"));
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(released, 0);
});

test("admin preview returns the connection on success or ordinary query failure", async () => {
  const { readAdminContent } = await import("../src/lib/content-api/query.ts");
  let acquired = 0, released = 0, queried = 0, fail = false;
  const connection = {
    execute: async (sql, params) => {
      queried++;
      assert.deepEqual(params, ["en", "home.hero"]);
      assert.match(sql, /^SELECT /);
      if (fail) throw new Error("synthetic read failure");
      return [[], []];
    },
    release: () => { released++; },
    destroy: () => assert.fail("Completed read must return connection"),
  };
  const database = { execute: connection.execute, getConnection: async () => { acquired++; return connection; } };
  assert.deepEqual(await readAdminContent(database, "en", "home.hero"), {
    locale: "en", key: "home.hero", version: 0, publishedVersion: null,
    draft: null, published: null, revisions: [],
  });
  assert.equal(acquired, 1);
  assert.equal(queried, 2);
  assert.equal(released, 1);
  fail = true;
  await assert.rejects(() => readAdminContent(database, "en", "home.hero"), /synthetic read failure/);
  assert.equal(acquired, 2);
  assert.equal(queried, 3);
  assert.equal(released, 2);
});
