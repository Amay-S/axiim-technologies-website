// Tests public/contact.php on a real PHP, with a stand-in for the email service. npm run test:php
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { mockResend } from "./mock-resend.mjs";

const php = process.env.PHP || "php";
const hasPhp = spawnSync(php, ["-v"]).status === 0;
// A machine without PHP may skip these. The deploy workflow may not.
if (!hasPhp && process.env.CI) throw new Error("PHP is required here, and was not found.");
const options = { skip: hasPhp ? false : "no php command on this machine" };

const source = readFileSync("public/contact.php", "utf8");
const KEY = "test-key-not-real";
const MAIL = 4412;
const cleanup = [];
let sent;

/** A server folder like Hostinger's: public_html, with the config beside it. */
async function serve(port, config) {
  const root = mkdtempSync(path.join(tmpdir(), "axiim-form-"));
  const web = path.join(root, "public_html");
  mkdirSync(web);
  copyFileSync("public/contact.php", path.join(web, "contact.php"));
  if (config) {
    const all = { resend_api_key: KEY, resend_url: `http://127.0.0.1:${MAIL}`, ...config };
    const body = Object.entries(all).map(([k, v]) => `'${k}' => ${JSON.stringify(v)}`);
    writeFileSync(path.join(root, "axiim-config.php"), `<?php return [${body.join(", ")}];`);
  }
  const child = spawn(php, ["-S", `127.0.0.1:${port}`, "-t", web], {
    stdio: "ignore",
    env: { ...process.env, PHP_CLI_SERVER_WORKERS: "4" },
  });
  cleanup.push(() => {
    child.kill();
    rmSync(root, { recursive: true, force: true });
  });
  for (let i = 0; i < 50; i++) {
    const up = await fetch(`http://127.0.0.1:${port}/contact.php`, { redirect: "manual" }).catch(() => null);
    if (up) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("PHP did not start");
}

// main: one visitor per test, named by a header. direct: the live setup, where no header is trusted.
const [main, direct, noKey, busy] = [4401, 4402, 4403, 4404];
before(async () => {
  if (!hasPhp) return;
  const mock = await mockResend(MAIL);
  sent = mock.sent;
  cleanup.push(() => mock.server.close());
  await Promise.all([
    serve(main, { client_ip_header: "HTTP_X_TEST_VISITOR" }),
    serve(direct, {}),
    serve(noKey, null),
    serve(busy, { client_ip_header: "HTTP_X_TEST_VISITOR", per_hour: 2 }),
  ]);
});
after(() => cleanup.forEach((f) => f()));

const id = () => Math.random().toString(36).slice(2, 10);
const good = (over = {}) => ({
  name: "Sam Tester",
  email: `${id()}@example.com`,
  company: "Example Co",
  service: "data-ai",
  message: "We need help moving to continuous delivery.",
  website: "",
  ...over,
});
const post = async (data, { port = main, headers = {} } = {}) => {
  const res = await fetch(`http://127.0.0.1:${port}/contact.php`, {
    method: "POST",
    body: new URLSearchParams(data),
    headers: { accept: "application/json", "x-test-visitor": id(), ...headers },
  });
  const text = await res.text();
  return { code: res.status, text, body: text.startsWith("{") ? JSON.parse(text) : null, headers: res.headers };
};
const mailsWith = (text) => sent.filter((s) => JSON.stringify(s.mail).includes(text));

test("service list and messages match the website", () => {
  const services = [...readFileSync("content/services.ts", "utf8").matchAll(/slug: "([^"]+)",\s+title: "([^"]+)"/g)];
  assert.equal(services.length, 6);
  for (const [, slug, title] of services) assert.ok(source.includes(`'${slug}' => '${title}'`), slug);
  const schema = readFileSync("src/lib/contact-schema.ts", "utf8");
  const messages = [...schema.matchAll(/"([A-Z][^"]+\.)"/g)].map((m) => m[1]);
  assert.ok(messages.length >= 11);
  for (const m of messages) assert.ok(source.includes(m), m);
});

test("sends the enquiry and a confirmation", options, async () => {
  const data = good();
  const res = await post(data);
  assert.deepEqual([res.code, res.body], [200, { status: "sent" }]);
  const mails = mailsWith(data.email);
  assert.equal(mails.length, 2);
  const [enquiry, confirmation] = mails.map((m) => m.mail);
  assert.deepEqual(enquiry.to, ["contact@axiimtechnologies.com"]);
  assert.equal(enquiry.reply_to, data.email);
  assert.equal(enquiry.subject, "Website enquiry from Sam Tester, Example Co");
  assert.ok(enquiry.text.includes("Service: Data & AI") && enquiry.text.includes(data.message));
  assert.deepEqual(confirmation.to, [data.email]);
  // Otherwise the form could send a stranger's words to anyone.
  assert.ok(!confirmation.text.includes("continuous delivery") && !confirmation.text.includes("Sam"));
  assert.equal(mails[0].key, `Bearer ${KEY}`);
  assert.ok(!res.text.includes(KEY));
});

test("refuses bad input with the right message", options, async () => {
  const cases = [
    [{ name: "" }, "name", "Enter your name."],
    [{ name: "x".repeat(101) }, "name", "Keep your name under 100 characters."],
    [{ name: "<b>Sam</b>" }, "name", "Remove the < and > characters from your name."],
    [{ email: "" }, "email", "Enter your work email so we can reply."],
    [{ email: "nope" }, "email", "Enter an email address like name@company.com."],
    [{ company: "x".repeat(151) }, "company", "Keep the company name under 150 characters."],
    [{ service: "made-up" }, "service", "Choose a service, or “Not sure yet”."],
    [{ message: "Hi" }, "message", "Add a little more detail, at least 20 characters."],
    [{ message: "x".repeat(5001) }, "message", "Keep your message under 5,000 characters."],
  ];
  for (const [over, field, message] of cases) {
    const before = sent.length;
    const res = await post(good(over));
    assert.equal(res.code, 422, field);
    assert.deepEqual(res.body, { status: "invalid", errors: { [field]: message } });
    assert.equal(sent.length, before);
  }
  const list = await post({ "name[]": "Sam", email: "a@example.com" });
  assert.equal(list.code, 422);
  assert.equal((await post(good({ message: "x".repeat(70000) }))).code, 413);
});

test("blocks email header injection in every one-line field", options, async () => {
  const before = sent.length;
  for (const brk of ["\r\n", "\n", "\r", "\0", "\u2028", "\u0085"])
    for (const field of ["name", "email", "company"]) {
      const value = `${field === "email" ? "sam@example.com" : "Sam"}${brk}Bcc: victim@example.com`;
      const res = await post(good({ [field]: value }));
      assert.equal(res.code, 422, `${field} ${JSON.stringify(brk)}`);
      assert.ok(res.body.errors[field]);
    }
  assert.equal(sent.length, before);
  // In the message, line breaks are normal text and stay in the body.
  const data = good({ message: "First line of the message.\r\nBcc: victim@example.com" });
  assert.equal((await post(data)).code, 200);
  for (const { mail } of mailsWith(data.email)) {
    assert.ok(!mail.subject.includes("\n"));
    assert.ok(!("bcc" in mail) && !("cc" in mail) && !("headers" in mail));
    assert.equal(mail.to.length, 1);
  }
});

test("honeypot reports success and sends nothing", options, async () => {
  const data = good({ website: "http://spam.example" });
  const res = await post(data);
  assert.deepEqual([res.code, res.body], [200, { status: "sent" }]);
  assert.equal(mailsWith(data.email).length, 0);
});

test("allows five messages per visitor, then stops", options, async () => {
  const headers = { "x-test-visitor": id() };
  for (let i = 0; i < 5; i++) assert.equal((await post(good(), { headers })).code, 200);
  const data = good();
  const res = await post(data, { headers });
  assert.deepEqual([res.code, res.body], [429, { status: "limited" }]);
  assert.equal(mailsWith(data.email).length, 0);
  assert.equal((await post(good())).code, 200, "other visitors are not affected");
});

test("the limit holds when messages arrive at the same moment", options, async () => {
  const headers = { "x-test-visitor": id() };
  const all = await Promise.all(Array.from({ length: 12 }, () => post(good(), { headers })));
  assert.equal(all.filter((r) => r.code === 200).length, 5);
});

test("a forged address header does not get around the limit", options, async () => {
  const codes = [];
  for (let i = 0; i < 6; i++) {
    const forged = `10.0.0.${i}`;
    const headers = { "x-forwarded-for": forged, "client-ip": forged, "cf-connecting-ip": forged };
    codes.push((await post(good(), { port: direct, headers })).code);
  }
  assert.deepEqual(codes, [200, 200, 200, 200, 200, 429]);
});

test("limits everyone together per hour", options, async () => {
  const codes = [];
  for (let i = 0; i < 3; i++) codes.push((await post(good(), { port: busy })).code);
  assert.deepEqual(codes, [200, 200, 429]);
});

test("refuses other websites, and sends plain visits to the contact page", options, async () => {
  assert.equal((await post(good(), { headers: { "sec-fetch-site": "cross-site" } })).code, 403);
  const res = await fetch(`http://127.0.0.1:${main}/contact.php`, { redirect: "manual" });
  assert.deepEqual([res.status, res.headers.get("location")], [303, "/contact/"]);
});

test("a missing key or a failing email service is reported without details", options, async () => {
  for (const res of [
    await post(good(), { port: noKey }),
    await post(good({ message: "PLEASE-FAIL this message in the mock." })),
  ]) {
    assert.ok(res.code >= 500);
    assert.deepEqual(res.body, { status: "failed" });
  }
});

test("without JavaScript the visitor gets a page, with input escaped", options, async () => {
  const headers = { accept: "text/html" };
  const ok = await post(good(), { headers });
  assert.ok(ok.text.includes("<h1>Thanks. Your message is on its way.</h1>"));
  const bad = await post(good({ name: "<script>alert(1)</script>" }), { headers });
  assert.equal(bad.code, 422);
  assert.ok(!bad.text.includes("<script>") && bad.text.includes("Remove the &lt; and &gt; characters"));
});
