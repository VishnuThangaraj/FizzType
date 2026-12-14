import { expect, test } from "@playwright/test";

test("loads FizzType home page and proxies healthcheck", async ({
  page,
  request,
}) => {
  const health = await request.get("/api/v1/health");
  expect(health.status()).toBe(200);
  const body = await health.json();
  expect(body.data.status).toBe("ok");

  await page.goto("/");
  await expect(page).toHaveTitle(/FizzType/);
  await expect(page.getByText("english")).toBeVisible();
});
