import { expect, test } from "@playwright/test";

test("home page renders FizzType and server health endpoint responds ok", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle("FizzType");
  await expect(page.getByRole("img", { name: "BrandIcon" })).toBeVisible();

  const healthRes = await request.get("/api/v1/health");
  expect(healthRes.status()).toBe(200);
  const body = await healthRes.json();
  expect(body.data.status).toBe("ok");
});
