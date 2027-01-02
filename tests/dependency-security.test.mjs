import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";
import test from "node:test";

const packageJson = JSON.parse(readFileSync("package.json", "utf8"));
const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
const braceCompat = JSON.parse(
  readFileSync("vendor/brace-expansion-compat/package.json", "utf8"),
);

const bracesCompat = JSON.parse(readFileSync("vendor/braces-compat/package.json", "utf8"));

function parts(version) {
  return String(version).replace(/^[^0-9]*/, "").split(".").slice(0, 3).map(Number);
}

function atLeast(version, minimum) {
  const left = parts(version);
  const right = parts(minimum);
  for (let index = 0; index < 3; index += 1) {
    const delta = (left[index] || 0) - (right[index] || 0);
    if (delta !== 0) return delta > 0;
  }
  return true;
}

test("direct dependencies meet the reviewed high-severity security floor", () => {
  assert.equal(atLeast(packageJson.dependencies.next, "16.5.2"), true);
  assert.equal(atLeast(packageJson.dependencies.sharp, "0.35.4"), true);
  assert.equal(atLeast(packageJson.dependencies.react, "19.2.8"), true);
  assert.equal(atLeast(packageJson.dependencies["react-dom"], "19.2.8"), true);
  assert.equal(atLeast(packageJson.dependencies["@sentry/nextjs"], "11.13.0"), true);
});

test("all locked fast-uri instances use the patched compatible release", () => {
  const versions = Object.entries(lock.packages || {})
    .filter(([name]) => name === "node_modules/fast-uri" || name.endsWith("/node_modules/fast-uri"))
    .map(([, metadata]) => metadata.version);
  // The Sentry upgrade may remove fast-uri entirely; absence is safe.
  for (const version of versions) {
    assert.equal(atLeast(version, "3.1.8"), true, `Unsafe fast-uri version: ${version}`);
  }
});

test("all locked sharp instances use a patched libvips line", () => {
  const versions = Object.entries(lock.packages || {})
    .filter(([name]) => name === "node_modules/sharp" || name.endsWith("/node_modules/sharp"))
    .map(([, metadata]) => metadata.version);
  assert.ok(versions.length > 0, "No sharp instances found in lockfile");
  for (const version of versions) {
    assert.equal(atLeast(version, "0.35.4"), true, `Unsafe sharp version: ${version}`);
  }
});

test("the locked transitive dependencies meet the reviewed security floors", () => {
  const expectations = [
    ["glob", "15.0.14"],
    ["js-yaml", "4.3.3"],
    ["ws", "8.23.4"],
    ["@isaacs/nonrecursive-glob-match", "1.1.11"],
    ["minimatch", "11.0.25", 11],
  ];
  for (const [name, minimum, major] of expectations) {
    const versions = Object.entries(lock.packages)
      .filter(([path, metadata]) =>
        path.endsWith(`node_modules/${name}`) &&
        (major === undefined || parts(metadata.version)[0] === major),
      )
      .map(([, metadata]) => metadata.version);
    for (const version of versions) {
      assert.ok(atLeast(version, minimum), `Unsafe ${name} version: ${version}`);
    }
  }
});

// Sentry 11.x still declares glob 14 and supplies Ignore.ignored with path-like
// objects exposing only fullpath and relative. Glob 15.0.16+ requires further
// Path methods that this caller does not supply; keep the compatible patched
// 15.0.15 pin until an upstream Sentry release changes or supports that contract.
test("Sentry's source-map glob and ignore filtering work with patched glob", async () => {
  const require = createRequire(import.meta.url);
  const bundlerCore = dirname(require.resolve("@sentry/bundler-plugins/core"));
  const { globFiles } = require(join(bundlerCore, "glob.js"));
  const { createUploadFilter } = require(join(bundlerCore, "upload-filter.js"));
  const fixture = mkdtempSync(join(tmpdir(), "sismo-sentry-glob-"));
  const previousCwd = process.cwd();
  try {
    mkdirSync(join(fixture, "assets", "private"), { recursive: true });
    writeFileSync(join(fixture, "assets", "public.js"), "public");
    writeFileSync(join(fixture, "assets", "private", "hidden.js"), "private");
    process.chdir(fixture);
    const matches = await globFiles("assets/**/*.js", { ignore: "assets/private/**" });
    assert.deepEqual(matches, [join(fixture, "assets", "public.js")]);
    const accepts = createUploadFilter({
      sourcemaps: { assets: "assets/**/*.js", ignore: "assets/private/**" },
    });
    assert.equal(accepts(join(fixture, "assets", "public.js")), true);
    assert.equal(accepts(join(fixture, "assets", "private", "hidden.js")), false);
    assert.equal(accepts(join(fixture, "assets", "public.css")), false);
    const acceptsWithAbsoluteIgnore = createUploadFilter({
      sourcemaps: {
        assets: "assets/**/*.js",
        ignore: join(fixture, "assets", "private", "**"),
      },
    });
    assert.equal(acceptsWithAbsoluteIgnore(join(fixture, "assets", "public.js")), true);
    assert.equal(acceptsWithAbsoluteIgnore(join(fixture, "assets", "private", "hidden.js")), false);
  } finally {
    process.chdir(previousCwd);
    rmSync(fixture, { recursive: true, force: true });
  }
});

test("brace-expansion compatibility wrapper uses the reviewed patched line", () => {
  assert.equal(
    atLeast(braceCompat.dependencies["brace-expansion-upstream"], "5.0.9"),
    true,
  );
});

test("locked braces is the local wrapper over the patched brace-expansion line", () => {
  const versions = Object.entries(lock.packages || {})
    .filter(([name]) => name === "node_modules/braces" || name.endsWith("/node_modules/braces"))
    .map(([, metadata]) => metadata);
  assert.ok(versions.length > 0, "No braces instances found in lockfile");
  for (const metadata of versions) {
    assert.equal(metadata.resolved, "vendor/braces-compat", "braces must resolve to the local wrapper");
  }
  assert.equal(packageJson.overrides.braces, "$braces");
  assert.equal(packageJson.devDependencies.braces, "file:vendor/braces-compat");
  assert.equal(
    atLeast(bracesCompat.dependencies["brace-expansion-upstream"], "5.0.9"),
    true,
  );
});

test("braces wrapper keeps the expansion behavior micromatch and fast-glob rely on", () => {
  const braces = createRequire(import.meta.url)("../vendor/braces-compat/index.js");
  assert.deepEqual(braces("foo/{a,b}/bar", { expand: true }), ["foo/a/bar", "foo/b/bar"]);
  assert.deepEqual(braces("{1..3}", { expand: true }), ["1", "2", "3"]);
  assert.deepEqual(
    braces("a/{b,}/{c,}/*", { expand: true, nodupes: true }).sort(),
    ["a///*", "a//c/*", "a/b//*", "a/b/c/*"],
  );
  assert.deepEqual(braces("foo/{a,b}/bar"), ["(foo/a/bar|foo/b/bar)"]);
  assert.deepEqual(braces("plain/path"), ["plain/path"]);
});

// Privacy-sensitive SDK configuration is shared by the two server runtimes.
test("Sentry v11 explicitly disables automatic personal and request data collection", async () => {
  for (const path of ["src/sentry.server.config.ts", "src/sentry.edge.config.ts"]) {
    const source = readFileSync(path, "utf8");
    assert.match(source, /dataCollection:\s*sentryDataCollection\b/, path);
    assert.doesNotMatch(source, /sendDefaultPii\s*:/, path);
  }
  const { sentryDataCollection } = await import("../src/lib/sentry-privacy.ts");
  assert.deepEqual(sentryDataCollection, {
    userInfo: false,
    cookies: false,
    httpHeaders: { request: false, response: false },
    httpBodies: [],
    urlQueryParams: false,
    genAI: { inputs: false, outputs: false },
    databaseQueryData: false,
    graphQL: { document: false, variables: false },
    stackFrameVariables: false,
  });
});
