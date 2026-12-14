import type { TypingResultData } from "../modules/typing/types/typing.types";

export interface ScreenshotThemeColors {
  background: string;
  accent: string;
  primary: string;
  tertiary: string;
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function captureResultScreenshot(
  result: TypingResultData,
  theme: ScreenshotThemeColors,
): Promise<"copied" | "downloaded"> {
  const canvas = document.createElement("canvas");
  canvas.width = 1000;
  canvas.height = 480;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Canvas 2D context unavailable");
  }

  ctx.fillStyle = theme.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Header brand
  ctx.fillStyle = theme.accent;
  ctx.font = "bold 28px monospace";
  ctx.fillText("FizzType", 48, 56);

  ctx.fillStyle = theme.primary;
  ctx.font = "16px monospace";
  ctx.fillText(
    `${result.testType.mode} ${result.testType.amount} · ${result.testType.language}`,
    48,
    84,
  );

  // Primary WPM & Accuracy
  ctx.fillStyle = theme.primary;
  ctx.font = "22px monospace";
  ctx.fillText("wpm", 48, 150);
  ctx.fillStyle = theme.accent;
  ctx.font = "bold 64px monospace";
  ctx.fillText(String(result.wpm), 48, 212);

  ctx.fillStyle = theme.primary;
  ctx.font = "22px monospace";
  ctx.fillText("acc", 48, 275);
  ctx.fillStyle = theme.accent;
  ctx.font = "bold 64px monospace";
  ctx.fillText(`${result.accuracy}%`, 48, 337);

  // Secondary metrics row
  const metrics = [
    { label: "raw", val: String(result.raw) },
    {
      label: "characters",
      val: `${result.characters.correct}/${result.characters.incorrect}/${result.characters.extra}/${result.characters.missed}`,
    },
    { label: "consistency", val: `${result.consistency}%` },
    { label: "time", val: `${result.time}s` },
  ];

  metrics.forEach((m, idx) => {
    const x = 48 + idx * 230;
    ctx.fillStyle = theme.primary;
    ctx.font = "16px monospace";
    ctx.fillText(m.label, x, 405);
    ctx.fillStyle = theme.tertiary;
    ctx.font = "bold 26px monospace";
    ctx.fillText(m.val, x, 438);
  });

  // Mini WPM chart on right
  if (result.history.length > 0) {
    const chartX = 300;
    const chartY = 120;
    const chartW = 640;
    const chartH = 210;
    const maxWpm = Math.max(
      20,
      result.wpm,
      ...result.history.map((h) => Math.max(h.wpm, h.raw)),
    );

    ctx.strokeStyle = theme.primary;
    ctx.globalAlpha = 0.2;
    ctx.strokeRect(chartX, chartY, chartW, chartH);
    ctx.globalAlpha = 1;

    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    result.history.forEach((pt, idx) => {
      const px =
        result.history.length === 1
          ? chartX + chartW / 2
          : chartX + (idx / (result.history.length - 1)) * chartW;
      const py = chartY + chartH - (pt.wpm / maxWpm) * chartH;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((out) => resolve(out), "image/png");
  });

  if (!blob) {
    throw new Error("Failed to encode PNG");
  }

  if (
    typeof ClipboardItem !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.write === "function"
  ) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      return "copied";
    } catch {
      downloadBlob(blob, "fizztype-result.png");
      return "downloaded";
    }
  }

  downloadBlob(blob, "fizztype-result.png");
  return "downloaded";
}
