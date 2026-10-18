import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { serveTalkDirectoriesInDev } from "../scripts/serve-talks-in-dev.mjs";

test("public talk directory URLs resolve without changing query or asset paths", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "talk-routes-"));
  try {
    const talk = path.join(root, "SaneCppLibraries/talks/pavia-2026");
    fs.mkdirSync(talk, { recursive: true });
    fs.writeFileSync(path.join(talk, "index.html"), "<!doctype html><title>Deck</title>");
    let middleware;
    serveTalkDirectoriesInDev(root).configureServer({ middlewares: { use(fn) { middleware = fn; } } });
    const invoke = (url) => {
      const request = { url }, response = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, end() { this.ended = true; } };
      let next = false;
      middleware(request, response, () => { next = true; });
      return { request, response, next };
    };
    const en = invoke("/SaneCppLibraries/talks/pavia-2026/?lang=en");
    assert.equal(en.request.url, "/SaneCppLibraries/talks/pavia-2026/index.html?lang=en");
    assert(en.next);
    const it = invoke("/SaneCppLibraries/talks/pavia-2026/?lang=it");
    assert.equal(it.request.url, "/SaneCppLibraries/talks/pavia-2026/index.html?lang=it");
    const redirect = invoke("/SaneCppLibraries/talks/pavia-2026?lang=it");
    assert.equal(redirect.response.statusCode, 308);
    assert.equal(redirect.response.headers.Location, "/SaneCppLibraries/talks/pavia-2026/?lang=it");
    assert(redirect.response.ended);assert(!redirect.next);
    for (const url of ["/SaneCppLibraries/talks/", "/SaneCppLibraries/talks/missing/", "/SaneCppLibraries/talks/pavia-2026/runtime/navigation.js", "/SaneCppLibraries/talks/pavia-2026/index.html", "/SaneCppLibraries/talks/%2e%2e/"]) {
      const result = invoke(url);assert(result.next);assert.equal(result.request.url, url);
    }
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
