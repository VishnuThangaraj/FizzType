import { beforeEach, describe, expect, it } from "vitest";
import { applyFontFamily } from "../fonts";

describe("Font loader (P6-T03)", () => {
  beforeEach(() => {
    document.head
      .querySelectorAll("link[data-fizztype-font]")
      .forEach((el) => el.remove());
  });

  it("updates --font-typing CSS variable and injects Google Font link once per font", () => {
    applyFontFamily("JetBrains Mono");
    expect(
      document.documentElement.style.getPropertyValue("--font-typing"),
    ).toContain("JetBrains Mono");

    const linksFirst = document.head.querySelectorAll(
      'link[data-fizztype-font="JetBrains Mono"]',
    );
    expect(linksFirst.length).toBe(1);

    // Calling again does not duplicate <link>
    applyFontFamily("JetBrains Mono");
    const linksSecond = document.head.querySelectorAll(
      'link[data-fizztype-font="JetBrains Mono"]',
    );
    expect(linksSecond.length).toBe(1);

    // System Monospace injects no external link
    applyFontFamily("System Monospace");
    expect(
      document.head.querySelectorAll('link[data-fizztype-font="System Monospace"]')
        .length,
    ).toBe(0);
  });
});
