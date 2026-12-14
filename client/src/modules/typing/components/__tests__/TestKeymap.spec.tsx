import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { TestKeymap, type KeymapStyle } from "../TestKeymap";

describe("TestKeymap (P6-T04)", () => {
  const styles: KeymapStyle[] = [
    "staggered",
    "alice",
    "matrix",
    "split",
    "split_matrix",
    "steno",
    "steno_matrix",
  ];

  it("renders all 7 keymap styles cleanly and hides when off", () => {
    const { container, rerender } = render(
      <TestKeymap
        keymapMode="off"
        keymapLayout="overrideSync"
        activeLayout="qwerty"
        keymapStyle="staggered"
        keymapLegendStyle="lowercase"
        keymapShowTopRow="always"
        keymapSize={1}
        nextChar="a"
        activeKeyCode={null}
        activeKeyError={false}
      />,
    );

    expect(screen.queryByLabelText("Visual keyboard map")).not.toBeInTheDocument();

    for (const style of styles) {
      rerender(
        <TestKeymap
          keymapMode="static"
          keymapLayout="overrideSync"
          activeLayout="qwerty"
          keymapStyle={style}
          keymapLegendStyle="lowercase"
          keymapShowTopRow="always"
          keymapSize={1}
          nextChar="a"
          activeKeyCode={null}
          activeKeyError={false}
        />,
      );
      const mapEl = container.querySelector(`[data-keymap-style="${style}"]`);
      expect(mapEl).not.toBeNull();
    }
  });

  it("highlights the expected next key in 'next' mode", () => {
    const { container } = render(
      <TestKeymap
        keymapMode="next"
        keymapLayout="dvorak"
        activeLayout="default"
        keymapStyle="staggered"
        keymapLegendStyle="lowercase"
        keymapShowTopRow="always"
        keymapSize={1}
        nextChar="e"
        activeKeyCode={null}
        activeKeyError={false}
      />,
    );

    // On Dvorak, 'e' lives on physical KeyD
    const activeKey = container.querySelector('[data-key-code="KeyD"]');
    expect(activeKey).toHaveAttribute("data-key-active", "true");
    expect(activeKey).toHaveTextContent("e");
  });
});
