import { expect, type Page, test } from "@playwright/test";

// The form in the browser, with the server's answer supplied by the test.
// contact-php.mjs tests the server side on a real PHP.
type Answer = { status: string; errors?: Record<string, string> };

async function answer(page: Page, code: number, body: Answer) {
  const posts: string[] = [];
  await page.route("**/contact.php", async (route) => {
    posts.push(route.request().postData() ?? "");
    await route.fulfill({ status: code, json: body });
  });
  return posts;
}

async function fill(page: Page, message = "We need help moving to continuous delivery.") {
  await page.getByLabel("Name", { exact: true }).fill("Sam Tester");
  await page.getByLabel("Work email").fill("sam@example.com");
  await page.getByLabel("Company").fill("Example Co");
  await page.getByLabel("Message", { exact: true }).fill(message);
}
const send = (page: Page) => page.getByRole("button", { name: "Send message" }).click();

test("sends every field and confirms", async ({ page }) => {
  const posts = await answer(page, 200, { status: "sent" });
  await page.goto("/contact/?service=data-ai");
  await expect(page.getByLabel("What do you need help with?")).toHaveValue("data-ai");
  await fill(page);
  await send(page);
  await expect(page.getByRole("heading", { name: "Thanks. Your message is on its way." })).toBeFocused();
  expect(posts).toHaveLength(1);
  // WebKit does not show tests the body of a form sent this way.
  if (posts[0])
    for (const v of ["Sam Tester", "sam@example.com", "Example Co", "data-ai", "website"])
      expect(posts[0]).toContain(v);
  await page.getByRole("button", { name: "Send another message" }).click();
  await expect(page.getByLabel("Message", { exact: true })).toHaveValue("");
});

test("shows specific errors next to each field, before sending", async ({ page }) => {
  const posts = await answer(page, 200, { status: "sent" });
  await page.goto("/contact/");
  await page.getByLabel("Work email").fill("nope");
  await page.getByLabel("Message", { exact: true }).fill("Hi");
  await send(page);
  await expect(page.locator("#name-error")).toHaveText("Enter your name.");
  await expect(page.locator("#email-error")).toHaveText("Enter an email address like name@company.com.");
  await expect(page.locator("#message-error")).toHaveText("Add a little more detail, at least 20 characters.");
  await expect(page.getByLabel("Name", { exact: true })).toBeFocused();
  expect(posts).toHaveLength(0);
});

test("shows errors that only the server finds", async ({ page }) => {
  await answer(page, 422, { status: "invalid", errors: { company: "Keep the company name on one line." } });
  await page.goto("/contact/");
  await fill(page);
  await send(page);
  await expect(page.locator("#company-error")).toHaveText("Keep the company name on one line.");
  await expect(page.getByLabel("Company")).toBeFocused();
});

test("keeps what was typed when sending fails or is limited", async ({ page }) => {
  const answers = [
    { status: 502, json: { status: "failed" } },
    { status: 429, json: { status: "limited" } },
    // Not from the script, such as a server error page. That is a failure too.
    { status: 500, contentType: "text/html", body: "<h1>Error</h1>" },
  ];
  await page.route("**/contact.php", (r) => r.fulfill(answers.shift()));
  await page.goto("/contact/");
  await fill(page);
  await send(page);
  await expect(page.getByText("Your message did not send.")).toBeVisible();
  await expect(page.getByLabel("Message", { exact: true })).toHaveValue(/continuous delivery/);
  await send(page);
  await expect(page.getByText("That is a lot of messages in a short time.")).toBeVisible();
  await send(page);
  await expect(page.getByText("Your message did not send.")).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the form posts straight to the server", async ({ page }) => {
    let method = "";
    await page.route("**/contact.php", (route) => {
      method = route.request().method();
      return route.fulfill({ contentType: "text/html", body: "<h1>Received</h1>" });
    });
    await page.goto("/contact/");
    await fill(page);
    await send(page);
    await expect(page.getByRole("heading", { name: "Received" })).toBeVisible();
    expect(method).toBe("POST");
  });
});
