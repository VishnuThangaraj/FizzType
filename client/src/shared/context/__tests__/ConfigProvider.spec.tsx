import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DEFAULT_CONFIG } from "@fizztype/shared";
import { ConfigProvider, useConfig } from "../ConfigProvider";

const Harness = () => {
  const { config, updateConfig, resetConfig, importConfig, exportConfig } =
    useConfig();

  const handleInvalidImport = () => {
    const res = importConfig(JSON.stringify({ fontSize: -5 }));
    const out = document.getElementById("import-status");
    if (out) out.textContent = res.ok ? "ok" : (res.error ?? "error");
  };

  const handleValidImport = () => {
    const res = importConfig(JSON.stringify({ blindMode: true, fontSize: 2.5 }));
    const out = document.getElementById("import-status");
    if (out) out.textContent = res.ok ? "ok" : (res.error ?? "error");
  };

  return (
    <div>
      <div data-testid="state">
        mode={config.mode};fontSize={config.fontSize};blind={String(config.blindMode)}
      </div>
      <div id="import-status" data-testid="import-status" />
      <pre data-testid="exported">{exportConfig()}</pre>
      <button type="button" onClick={() => updateConfig({ mode: "words", fontSize: 2 })}>
        update
      </button>
      <button type="button" onClick={handleInvalidImport}>
        import-invalid
      </button>
      <button type="button" onClick={handleValidImport}>
        import-valid
      </button>
      <button type="button" onClick={resetConfig}>
        reset
      </button>
    </div>
  );
};

describe("ConfigProvider (P6-T01)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("persists config updates in localStorage across remounts and resets cleanly", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <ConfigProvider>
        <Harness />
      </ConfigProvider>,
    );

    expect(screen.getByTestId("state")).toHaveTextContent(
      `mode=${DEFAULT_CONFIG.mode};fontSize=${DEFAULT_CONFIG.fontSize};blind=false`,
    );

    await user.click(screen.getByRole("button", { name: "update" }));
    expect(screen.getByTestId("state")).toHaveTextContent("mode=words;fontSize=2");

    unmount();

    // Remount picks up persisted values from localStorage
    render(
      <ConfigProvider>
        <Harness />
      </ConfigProvider>,
    );
    expect(screen.getByTestId("state")).toHaveTextContent("mode=words;fontSize=2");

    await user.click(screen.getByRole("button", { name: "reset" }));
    expect(screen.getByTestId("state")).toHaveTextContent(
      `mode=${DEFAULT_CONFIG.mode};fontSize=${DEFAULT_CONFIG.fontSize}`,
    );
  });

  it("recovers safely from corrupt JSON in localStorage", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    localStorage.setItem("fizztype_config", "{corrupt-json!!!");

    render(
      <ConfigProvider>
        <Harness />
      </ConfigProvider>,
    );

    expect(screen.getByTestId("state")).toHaveTextContent(
      `mode=${DEFAULT_CONFIG.mode};fontSize=${DEFAULT_CONFIG.fontSize}`,
    );
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  it("rejects invalid importConfig payloads without corrupting current state", async () => {
    const user = userEvent.setup();
    render(
      <ConfigProvider>
        <Harness />
      </ConfigProvider>,
    );

    await user.click(screen.getByRole("button", { name: "import-invalid" }));
    expect(screen.getByTestId("import-status")).toHaveTextContent(/fontSize/i);
    expect(screen.getByTestId("state")).toHaveTextContent(
      `fontSize=${DEFAULT_CONFIG.fontSize}`,
    );

    await user.click(screen.getByRole("button", { name: "import-valid" }));
    expect(screen.getByTestId("import-status")).toHaveTextContent("ok");
    expect(screen.getByTestId("state")).toHaveTextContent("fontSize=2.5;blind=true");
  });
});
