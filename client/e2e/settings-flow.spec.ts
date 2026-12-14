import { expect, test } from "@playwright/test";

test.describe("Phase 6 E2E Settings & Persistence Flow", () => {
  test("updates blindMode & keymapMode on /settings, persists across reload, and displays keymap on /", async ({
    page,
  }) => {
    await page.goto("/settings");

    await expect(page.getByRole("heading", { name: "behavior" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "danger zone" })).toBeVisible();

    const search = page.getByLabel("Search settings");
    await search.fill("blind mode");
    const blindRow = page.locator('[data-setting-key="blindMode"]');
    await blindRow.getByRole("button", { name: "on" }).click();

    await search.fill("keymap mode");
    const keymapRow = page.locator('[data-setting-key="keymapMode"]');
    await keymapRow.getByRole("button", { name: "next" }).click();

    await page.reload();
    const persisted = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("fizztype_config") ?? "{}"),
    );
    expect(persisted.blindMode).toBe(true);
    expect(persisted.keymapMode).toBe("next");

    await page.goto("/");
    await expect(page.getByLabel("Visual keyboard map")).toBeVisible();
  });
});
