import { afterEach, describe, expect, it, vi } from "vitest";
import { TypingEngine } from "../typing-engine";

describe("TypingEngine", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("preserves case sensitivity and tracks accurate word completion", () => {
    let perf = 0;
    const engine = new TypingEngine({
      mode: "words",
      mode2: "2",
      language: "english",
      targetWords: ["Hello", "world"],
      quickEnd: true,
      now: () => perf,
      wallNow: () => 1000 + perf,
    });

    engine.insertText("hello");
    perf += 1000;
    expect(engine.getSnapshot().incorrectInputs).toBe(1); // 'h' vs 'H'
    engine.space();
    expect(engine.getSnapshot().activeWordIndex).toBe(1);

    engine.insertText("world");
    expect(engine.getSnapshot().status).toBe("finished");
  });

  it("supports Ctrl+Backspace, freedomMode, and confidenceMode constraints", () => {
    const engine = new TypingEngine({
      mode: "words",
      mode2: "2",
      language: "english",
      targetWords: ["alpha", "beta"],
      freedomMode: false,
      confidenceMode: "off",
    });

    engine.insertText("alpha ");
    // Cannot backspace into correct previous word when freedomMode=false
    engine.backspace();
    expect(engine.getSnapshot().activeWordIndex).toBe(1);

    // Can return into wrong previous word
    const freeEngine = new TypingEngine({
      mode: "words",
      mode2: "2",
      language: "english",
      targetWords: ["alpha", "beta"],
      freedomMode: true,
      quickEnd: false,
    });
    freeEngine.insertText("alpha beta");
    freeEngine.deleteWordBackward();
    expect(freeEngine.getSnapshot().typedWords[1]).toBe("");
    freeEngine.backspace();
    expect(freeEngine.getSnapshot().activeWordIndex).toBe(0);

    // confidenceMode max blocks all backspace
    const maxEngine = new TypingEngine({
      mode: "words",
      mode2: "2",
      language: "english",
      targetWords: ["alpha", "beta"],
      confidenceMode: "max",
    });
    maxEngine.insertText("alx");
    maxEngine.backspace();
    expect(maxEngine.getSnapshot().typedWords[0]).toBe("alx");
  });

  it("enforces stopOnError and expert/master difficulty failures", () => {
    const stopLetter = new TypingEngine({
      mode: "words",
      mode2: "1",
      language: "english",
      targetWords: ["cat"],
      stopOnError: "letter",
    });
    stopLetter.insertText("cxat");
    // 'x' blocked; 'a' and 't' proceed cleanly
    expect(stopLetter.getSnapshot().typedWords[0]).toBe("cat");

    const master = new TypingEngine({
      mode: "words",
      mode2: "1",
      language: "english",
      targetWords: ["cat"],
      difficulty: "master",
    });
    master.insertText("cx");
    expect(master.getSnapshot().status).toBe("failed");
    expect(master.getSnapshot().failReason).toBe("master");

    const expert = new TypingEngine({
      mode: "words",
      mode2: "2",
      language: "english",
      targetWords: ["cat", "dog"],
      difficulty: "expert",
    });
    expert.insertText("cxt ");
    expect(expert.getSnapshot().status).toBe("failed");
    expect(expert.getSnapshot().failReason).toBe("expert");
  });

  it("supports zen mode, IME composition, and quickEnd=false", () => {
    const zen = new TypingEngine({
      mode: "zen",
      mode2: "zen",
      language: "english",
      targetWords: [],
    });
    zen.insertText("hello world");
    expect(zen.getSnapshot().typedWords).toEqual(["hello", "world"]);
    zen.bailOut();
    expect(zen.getSnapshot().status).toBe("bailedOut");

    const ime = new TypingEngine({
      mode: "words",
      mode2: "1",
      language: "english",
      targetWords: ["café"],
      quickEnd: false,
    });
    ime.compositionStart();
    ime.compositionUpdate("caf");
    expect(ime.getSnapshot().composingText).toBe("caf");
    ime.compositionEnd("café");
    expect(ime.getSnapshot().status).toBe("running"); // quickEnd=false waits for space
    ime.space();
    expect(ime.getSnapshot().status).toBe("finished");
  });

  it("appends extra words dynamically when approaching end in time mode", () => {
    const words = Array.from({ length: 35 }, (_, i) => `w${i}`);
    const onNeedMoreWords = vi.fn(() => ["extra1", "extra2", "extra3"]);
    const engine = new TypingEngine({
      mode: "time",
      mode2: "15",
      language: "english",
      targetWords: words,
      onNeedMoreWords,
    });

    for (let i = 0; i < 6; i++) {
      engine.insertText(`w${i} `);
    }
    expect(onNeedMoreWords).toHaveBeenCalled();
    expect(engine.getSnapshot().words.length).toBeGreaterThan(35);
    engine.destroy();
  });
});
