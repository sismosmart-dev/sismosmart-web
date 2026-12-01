import assert from "node:assert/strict";
import { test } from "node:test";

import {
  contactSchema,
  getClientKey,
  hasSpamTrap,
  maxFormBodyBytes,
  maxRequestsPerWindow,
  readLimitedJsonBody,
  RateLimiter,
  waitlistSchema,
} from "../src/app/api/_lib/validation.ts";

const validContact = {
  consent: true,
  email: "person@example.com",
  message: "Hello, I would like to know more about the pilot program.",
  name: "Ada Lovelace",
  subject: "Pilot program",
};

const validWaitlist = {
  consent: true,
  email: "person@example.com",
};


test("readLimitedJsonBody parses JSON below the byte limit", async () => {
  const request = new Request("https://example.test/api/contact", {
    body: JSON.stringify(validContact),
    headers: { "content-type": "application/json" },
    method: "POST",
  });
  const result = await readLimitedJsonBody(request);

  assert.equal(result.ok, true);
  assert.deepEqual(result.value, validContact);
});

test("readLimitedJsonBody rejects a declared oversized payload", async () => {
  const request = new Request("https://example.test/api/contact", {
    body: "{}",
    headers: {
      "content-length": String(maxFormBodyBytes + 1),
      "content-type": "application/json",
    },
    method: "POST",
  });
  const result = await readLimitedJsonBody(request);

  assert.deepEqual(result, { code: "PAYLOAD_TOO_LARGE", ok: false });
});

test("readLimitedJsonBody rejects a streamed payload above the byte limit", async () => {
  const request = new Request("https://example.test/api/contact", {
    body: JSON.stringify({ message: "x".repeat(maxFormBodyBytes) }),
    headers: { "content-type": "application/json" },
    method: "POST",
  });
  const result = await readLimitedJsonBody(request);

  assert.deepEqual(result, { code: "PAYLOAD_TOO_LARGE", ok: false });
});

test("readLimitedJsonBody rejects malformed JSON", async () => {
  const request = new Request("https://example.test/api/contact", {
    body: "{not-json",
    headers: { "content-type": "application/json" },
    method: "POST",
  });
  const result = await readLimitedJsonBody(request);

  assert.deepEqual(result, { code: "INVALID_JSON", ok: false });
});

test("contactSchema accepts a well-formed submission", () => {
  const result = contactSchema.safeParse(validContact);
  assert.equal(result.success, true);
});

test("contactSchema rejects a missing/invalid email", () => {
  const result = contactSchema.safeParse({ ...validContact, email: "not-an-email" });
  assert.equal(result.success, false);
});

test("contactSchema rejects a message that is too short", () => {
  const result = contactSchema.safeParse({ ...validContact, message: "hi" });
  assert.equal(result.success, false);
});

test("contactSchema enforces trimmed text boundaries", () => {
  for (const [field, min, max] of [["name", 2, 160], ["subject", 2, 180], ["message", 10, 3000]]) {
    for (const length of [min, max]) {
      assert.equal(contactSchema.safeParse({ ...validContact, [field]: "x".repeat(length) }).success, true);
    }
    for (const value of ["x".repeat(min - 1), "x".repeat(max + 1), "  " + "x".repeat(min - 1) + "  "]) {
      assert.equal(contactSchema.safeParse({ ...validContact, [field]: value }).success, false);
    }
  }
});

test("contactSchema rejects consent values other than true/'true'/'on'", () => {
  const result = contactSchema.safeParse({ ...validContact, consent: "nope" });
  assert.equal(result.success, false);
});

test("contactSchema accepts consent as the string 'on' (native HTML checkbox)", () => {
  const result = contactSchema.safeParse({ ...validContact, consent: "on" });
  assert.equal(result.success, true);
});

test("waitlistSchema accepts a minimal submission (only email + consent required)", () => {
  const result = waitlistSchema.safeParse(validWaitlist);
  assert.equal(result.success, true);
});

test("waitlistSchema coerces number_of_buildings from a numeric string", () => {
  const result = waitlistSchema.safeParse({ ...validWaitlist, number_of_buildings: "12" });
  assert.equal(result.success, true);
  assert.equal(result.data?.number_of_buildings, 12);
});

test("waitlistSchema treats an empty number_of_buildings string as absent", () => {
  const result = waitlistSchema.safeParse({ ...validWaitlist, number_of_buildings: "" });
  assert.equal(result.success, true);
  assert.equal(result.data?.number_of_buildings, undefined);
});

test("waitlistSchema rejects an out-of-range number_of_buildings", () => {
  const result = waitlistSchema.safeParse({ ...validWaitlist, number_of_buildings: "999999" });
  assert.equal(result.success, false);
});

test("hasSpamTrap flags a filled honeypot field", () => {
  assert.equal(hasSpamTrap({ ...validContact, website: "http://spam.example" }), true);
  assert.equal(hasSpamTrap({ ...validContact, company_url: "spam" }), true);
  assert.equal(hasSpamTrap({ ...validContact, homepage: "spam" }), true);
});

test("hasSpamTrap ignores empty/whitespace honeypot fields", () => {
  assert.equal(hasSpamTrap({ ...validContact, website: "" }), false);
  assert.equal(hasSpamTrap({ ...validContact, website: "   " }), false);
});

test("getClientKey prefers Cloudflare's visitor IP", () => {
  const key = getClientKey(
    "192.0.2.44",
    "203.0.113.7 (attacker-supplied), 198.51.100.20",
    "198.51.100.30",
  );
  assert.equal(key, "192.0.2.44");
});

test("getClientKey falls back to the nearest forwarded hop, then x-real-ip", () => {
  assert.equal(
    getClientKey(null, "203.0.113.7 (attacker-supplied), 198.51.100.20", null),
    "198.51.100.20",
  );
  assert.equal(getClientKey(null, null, "192.0.2.5"), "192.0.2.5");
  assert.equal(getClientKey(null, null, null), "unknown");
});

test("getClientKey handles realistic Cloudflare and Passenger proxy chains", () => {
  assert.equal(
    getClientKey(
      " 2001:db8::44 ",
      "203.0.113.9, 172.64.12.4, 127.0.0.1",
      "127.0.0.1",
    ),
    "2001:db8::44",
  );
  assert.equal(
    getClientKey(null, "203.0.113.9, 172.64.12.4, 127.0.0.1", "127.0.0.1"),
    "127.0.0.1",
  );
  assert.equal(
    getClientKey("198.51.100.77", "198.51.100.10, 198.51.100.11", "9.9.9.9"),
    "198.51.100.77",
  );
});

test("RateLimiter allows up to the configured burst then blocks", () => {
  const limiter = new RateLimiter();
  const now = Date.now();

  for (let i = 0; i < maxRequestsPerWindow; i += 1) {
    assert.equal(limiter.isLimited("client-a", now), false, `request ${i + 1} should be allowed`);
  }
  assert.equal(limiter.isLimited("client-a", now), true, "request beyond the burst should be blocked");
});

test("RateLimiter tracks clients independently", () => {
  const limiter = new RateLimiter();
  const now = Date.now();

  for (let i = 0; i < maxRequestsPerWindow; i += 1) {
    limiter.isLimited("client-a", now);
  }
  assert.equal(limiter.isLimited("client-a", now), true);
  assert.equal(limiter.isLimited("client-b", now), false);
});

test("RateLimiter resets a client's budget after the window elapses", () => {
  const limiter = new RateLimiter();
  const start = Date.now();

  for (let i = 0; i < maxRequestsPerWindow; i += 1) {
    limiter.isLimited("client-a", start);
  }
  assert.equal(limiter.isLimited("client-a", start), true);

  const afterWindow = start + 10 * 60 * 1000 + 1;
  assert.equal(limiter.isLimited("client-a", afterWindow), false);
});

const validPilot = {
  ...validWaitlist,
  source: "pilot-program",
  path: "/tr/pilot-program",
  name: "Example Visitor",
  organization: "Example Organization",
  country: "Example Country",
  role: "Engineer",
  number_of_buildings: 3,
  interest_type: "campuses",
  building_type: "campus",
  message: "Example pilot inquiry",
};

test("pilot submissions require every field shown as required in the form", () => {
  assert.equal(waitlistSchema.safeParse(validPilot).success, true);
  for (const field of ["name", "organization", "country", "role", "number_of_buildings", "interest_type", "building_type", "message"]) {
    const missing = { ...validPilot };
    delete missing[field];
    assert.equal(waitlistSchema.safeParse(missing).success, false, "missing " + field);
    assert.equal(waitlistSchema.safeParse({ ...validPilot, [field]: " " }).success, false, "blank " + field);
  }
  assert.equal(waitlistSchema.safeParse({ ...validPilot, number_of_buildings: 0 }).success, false);
  assert.equal(waitlistSchema.safeParse({ ...validWaitlist, path: "/tr/pilot-program" }).success, false);
  assert.equal(waitlistSchema.safeParse({ ...validWaitlist, source: "pilot-program" }).success, false);
  assert.equal(waitlistSchema.safeParse({ ...validWaitlist, source: "homepage-newsletter", path: "/en" }).success, true);
});

test("building count accepts only integers, decimal strings and absent optional values", () => {
  for (const value of [true, false, [], [12], {}, " ", "0x10", "1e2", "12.0", "12\n", -1, 1.5, 100001, "100001"]) {
    assert.equal(waitlistSchema.safeParse({ ...validWaitlist, number_of_buildings: value }).success, false, JSON.stringify(value));
  }
  for (const value of [0, "0", 12, "0012", 100000, "100000"]) {
    const result = waitlistSchema.safeParse({ ...validWaitlist, number_of_buildings: value });
    assert.equal(result.success, true, String(value));
    assert.equal(result.data.number_of_buildings, Number(value));
  }
  for (const value of ["", null, undefined]) {
    const result = waitlistSchema.safeParse({ ...validWaitlist, number_of_buildings: value });
    assert.equal(result.success, true);
    assert.equal(result.data.number_of_buildings, undefined);
  }
});

test("waitlist API rejects invalid pilot requests before forwarding", async (t) => {
  const { POST } = await import("../src/app/api/waitlist/route.ts");
  const previousEndpoint = process.env.WAITLIST_FORM_ENDPOINT;
  process.env.WAITLIST_FORM_ENDPOINT = "https://mock.invalid/waitlist";
  t.after(() => {
    if (previousEndpoint === undefined) delete process.env.WAITLIST_FORM_ENDPOINT;
    else process.env.WAITLIST_FORM_ENDPOINT = previousEndpoint;
  });
  const forward = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 204 }));
  for (const payload of [
    { ...validWaitlist, source: "pilot-program" },
    { ...validPilot, number_of_buildings: true },
  ]) {
    const response = await POST(new Request("https://example.test/api/waitlist", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    }));
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { code: "VALIDATION_FAILED", ok: false });
  }
  assert.equal(forward.mock.callCount(), 0);
});

test("body reader times out stalled requests and cancels without waiting for the producer", async () => {
  let cancelled = false;
  let fallback;
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode("{"));
      fallback = setTimeout(() => controller.close(), 150);
    },
    cancel() {
      cancelled = true;
      clearTimeout(fallback);
      return new Promise(() => {});
    },
  });
  try {
    const request = new Request("https://example.test/api/contact", {
      body: stream, method: "POST", duplex: "half",
    });
    const result = await Promise.race([
      readLimitedJsonBody(request, maxFormBodyBytes, 20),
      new Promise((resolve) => setTimeout(() => resolve("still waiting"), 300)),
    ]);
    assert.deepEqual(result, { code: "REQUEST_BODY_TIMEOUT", ok: false });
    assert.equal(cancelled, true);
    assert.equal(stream.locked, false);
  } finally {
    clearTimeout(fallback);
  }
});

test("body reader converts stream failures to a controlled invalid JSON result", async () => {
  const request = new Request("https://example.test/api/contact", {
    body: new ReadableStream({
      pull(controller) { controller.error(new Error("synthetic broken stream")); },
    }),
    method: "POST", duplex: "half",
  });
  assert.deepEqual(await readLimitedJsonBody(request), { code: "INVALID_JSON", ok: false });
});

test("oversize streaming rejection does not wait on producer cancellation", async () => {
  let cancelled = false;
  const request = new Request("https://example.test/api/contact", {
    body: new ReadableStream({
      start(controller) { controller.enqueue(new Uint8Array(9)); },
      cancel() { cancelled = true; return new Promise(() => {}); },
    }),
    method: "POST", duplex: "half",
  });
  const result = await Promise.race([
    readLimitedJsonBody(request, 8, 20),
    new Promise((resolve) => setTimeout(() => resolve("still waiting"), 300)),
  ]);
  assert.deepEqual(result, { code: "PAYLOAD_TOO_LARGE", ok: false });
  assert.equal(cancelled, true);
  assert.equal(request.body.locked, false);
});

test("body deadline applies to the whole stream, not individual chunks", async () => {
  let interval, fallback;
  const stream = new ReadableStream({
    start(controller) {
      interval = setInterval(() => controller.enqueue(new Uint8Array([32])), 5);
      fallback = setTimeout(() => { clearInterval(interval); controller.close(); }, 200);
    },
    cancel() { clearInterval(interval); clearTimeout(fallback); },
  });
  try {
    const request = new Request("https://example.test/api/contact", {
      body: stream, method: "POST", duplex: "half",
    });
    assert.deepEqual(await readLimitedJsonBody(request, 1024, 40), {
      code: "REQUEST_BODY_TIMEOUT", ok: false,
    });
  } finally {
    clearInterval(interval);
    clearTimeout(fallback);
  }
});

test("public form routes return HTTP 408 for a stalled body without forwarding", async (t) => {
  const { POST: contact } = await import("../src/app/api/contact/route.ts");
  const { POST: waitlist } = await import("../src/app/api/waitlist/route.ts");
  const forward = t.mock.method(globalThis, "fetch", async () => {
    throw new Error("unexpected forwarding");
  });
  const fixtures = [contact, waitlist].map((handler) => {
    let fallback;
    const stream = new ReadableStream({
      start(controller) { fallback = setTimeout(() => controller.close(), 5500); },
      cancel() { clearTimeout(fallback); },
    });
    return {
      handler,
      request: new Request("https://example.test/api/form", {
        body: stream, method: "POST", duplex: "half",
      }),
      cleanup: () => clearTimeout(fallback),
    };
  });
  try {
    const responses = await Promise.all(fixtures.map(({ handler, request }) => handler(request)));
    for (const response of responses) {
      assert.equal(response.status, 408);
      assert.deepEqual(await response.json(), { code: "REQUEST_BODY_TIMEOUT", ok: false });
    }
    assert.equal(forward.mock.callCount(), 0);
  } finally {
    for (const fixture of fixtures) fixture.cleanup();
  }
});
