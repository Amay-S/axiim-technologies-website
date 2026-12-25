import { expect, type Page, test } from "@playwright/test";

type Mail = { to: string | string[]; reply_to?: string | string[]; subject: string; text: string };
const outbox = async (page: Page) => (await (await page.request.get("http://localhost:4312/sent")).json()) as Mail[];
const unique = () => Math.random().toString(36).slice(2, 10);

// Each test gets its own address, so the rate limit does not carry over between tests.
test.beforeEach(({ context }) => context.setExtraHTTPHeaders({ "x-forwarded-for": `test-${unique()}` }));

async function fill(page: Page, email: string, message = "We need help moving to continuous delivery.") {
  await page.getByLabel("Name", { exact: true }).fill("Sam Tester");
  await page.getByLabel("Work email").fill(email);
  await page.getByLabel("Company").fill("Example Co");
  await page.getByLabel("Message", { exact: true }).fill(message);
}
const send = (page: Page) => page.getByRole("button", { name: "Send message" }).click();

test("delivers the enquiry and a confirmation", async ({ page }) => {
  const email = `${unique()}@example.com`;
  await page.goto("/contact?service=data-ai");
  await expect(page.getByLabel("What do you need help with?")).toHaveValue("data-ai");
  await fill(page, email);
  await send(page);
  await expect(page.getByRole("heading", { name: "Thanks. Your message is on its way." })).toBeFocused();
  const mails = (await outbox(page)).filter((m) => JSON.stringify(m).includes(email));
  expect(mails).toHaveLength(2);
  const enquiry = mails.find((m) => m.subject.startsWith("Website enquiry"))!;
  expect([enquiry.to].flat()).toEqual(["contact@axiimtechnologies.com"]);
  expect([enquiry.reply_to].flat()).toEqual([email]);
  expect(enquiry.text).toContain("Service: Data & AI");
  const confirmation = mails.find((m) => m.subject === "We have your message")!;
  expect([confirmation.to].flat()).toEqual([email]);
  expect(confirmation.text).not.toContain("continuous delivery");
});

test("shows specific errors next to each field", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Work email").fill("nope");
  await page.getByLabel("Message", { exact: true }).fill("Hi");
  await send(page);
  await expect(page.locator("#name-error")).toHaveText("Enter your name.");
  await expect(page.locator("#email-error")).toHaveText("Enter an email address like name@company.com.");
  await expect(page.locator("#message-error")).toHaveText("Add a little more detail, at least 20 characters.");
  await expect(page.getByLabel("Name", { exact: true })).toBeFocused();
});

test("keeps what was typed when sending fails", async ({ page }) => {
  await page.goto("/contact");
  const message = "PLEASE-FAIL this message in the mock server.";
  await fill(page, `${unique()}@example.com`, message);
  await send(page);
  await expect(page.getByText("Your message did not send.")).toBeVisible();
  await expect(page.getByLabel("Message", { exact: true })).toHaveValue(message);
  await expect(page.getByText("RESEND")).toHaveCount(0);
});

test("honeypot drops bots quietly", async ({ page }) => {
  const email = `${unique()}@example.com`;
  await page.goto("/contact");
  await fill(page, email);
  await page.locator('input[name="website"]').evaluate((e: HTMLInputElement) => (e.value = "http://spam.example"));
  await send(page);
  await expect(page.getByText("Thanks. Your message is on its way.")).toBeVisible();
  expect(JSON.stringify(await outbox(page))).not.toContain(email);
});

test("limits repeated messages", async ({ page }) => {
  await page.goto("/contact");
  for (let i = 0; i < 5; i++) {
    await fill(page, `${unique()}@example.com`);
    await send(page);
    await page.getByRole("button", { name: "Send another message" }).click();
  }
  await fill(page, `${unique()}@example.com`);
  await send(page);
  await expect(page.getByText("That is a lot of messages in a short time.")).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the form still sends", async ({ page }) => {
    const email = `${unique()}@example.com`;
    await page.goto("/contact");
    await fill(page, email);
    await send(page);
    await expect(page.getByText("Thanks. Your message is on its way.")).toBeVisible();
    expect(JSON.stringify(await outbox(page))).toContain(email);
  });
});
