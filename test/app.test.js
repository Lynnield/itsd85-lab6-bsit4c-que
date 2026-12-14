import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { app, add } from "../src/app.js";

let server;
let baseUrl;

before(async () => {
  server = app.listen(0); // 0 = any free port
  await once(server, "listening");
  baseUrl = `http://localhost:${server.address().port}`;
});

after(() => server.close());

test("add() sums two numbers", () => {
  assert.equal(add(2, 3), 5);
});

test("GET /health returns ok", async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, "ok");
});

test("GET /api/add rejects non-numbers", async () => {
  const res = await fetch(`${baseUrl}/api/add?a=x&b=2`);
  assert.equal(res.status, 400);
});

test("homepage identifies the lab and reports the running version", async () => {
  const res = await fetch(baseUrl);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /<h1>ITSD 85 CI\/CD Lab/);
  assert.ok(html.includes("Deployed version: " + (process.env.APP_VERSION || "dev")));
});

test("GET /api/add returns a numeric sum for signed decimals", async () => {
  const res = await fetch(baseUrl + "/api/add?a=-1.5&b=4");
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { result: 2.5 });
});
