import { expect, test } from "@playwright/test";

test.describe("Phase 5 E2E Typing Flow", () => {
  test("completes a 10-word test, opens words history, switches theme via command line, and shows 404 on unknown route", async ({
    page,
  }) => {
    await page.goto("/");

    // Select words 10 mode
    await page.getByRole("button", { name: "words", exact: true }).click();
    await page.getByRole("button", { name: "10", exact: true }).click();

    // Collect rendered 10 words
    const wordLocator = page.locator("[data-word-index]");
    await expect(wordLocator).toHaveCount(10);

    const words = await wordLocator.evaluateAll((els) =>
      els.map((el) => el.textContent ?? ""),
    );

    // Click the typing words area to focus the hidden #wordsInput and type each word
    await wordLocator.first().click();

    for (let i = 0; i < words.length; i++) {
      await page.keyboard.type(words[i]!, { delay: 5 });
      if (i < words.length - 1) {
        await page.keyboard.type(" ", { delay: 5 });
      }
    }

    // Result view should now appear
    await expect(page.getByText("wpm", { exact: true })).toBeVisible();
    await expect(page.getByText("acc", { exact: true })).toBeVisible();

    // Toggle Words History
    await page.getByRole("button", { name: "Toggle words history" }).click();
    await expect(page.getByLabel("Words history", { exact: true })).toBeVisible();

    // Open Command Line with Escape and switch theme to dracula
    await page.keyboard.press("Escape");
    const cmdSearch = page.getByLabel("Command line search");
    await expect(cmdSearch).toBeVisible();
    await cmdSearch.fill("theme dracula");
    await page.keyboard.press("Enter");
    await expect(page.getByText("dracula")).toBeVisible();

    // Unknown route renders 404
    await page.goto("/this-route-does-not-exist");
    await expect(page.getByText("404")).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to test" })).toBeVisible();
  });
});
