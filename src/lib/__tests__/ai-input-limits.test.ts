import { describe, expect, it } from "vitest";
import {
  AI_INPUT_LIMITS,
  clampToCharLimit,
  wouldKeystrokeOverflow,
  wouldPasteOverflow,
} from "@/lib/ai/input-limits";

describe("AI input character limits and overflow detection", () => {
  it("clamps oversized strings without altering strings within the limit", () => {
    expect(clampToCharLimit("hello", 10)).toEqual({
      text: "hello",
      truncated: false,
    });
    expect(clampToCharLimit("hello world", 5)).toEqual({
      text: "hello",
      truncated: true,
    });
  });

  it("detects paste overflows accurately including text replacements", () => {
    expect(
      wouldPasteOverflow({
        currentValue: "abcde",
        selectionStart: 5,
        selectionEnd: 5,
        pastedText: "12345",
        maxChars: 10,
      })
    ).toBe(false);

    expect(
      wouldPasteOverflow({
        currentValue: "abcde",
        selectionStart: 5,
        selectionEnd: 5,
        pastedText: "123456",
        maxChars: 10,
      })
    ).toBe(true);

    // Replacing 4 selected characters with 6 fits inside a 10-char cap (5 - 4 + 6 = 7)
    expect(
      wouldPasteOverflow({
        currentValue: "abcde",
        selectionStart: 1,
        selectionEnd: 5,
        pastedText: "123456",
        maxChars: 10,
      })
    ).toBe(false);
  });

  it("detects printable keystroke overflow only when at cap with no selection or modifiers", () => {
    expect(
      wouldKeystrokeOverflow({
        currentValue: "12345",
        selectionStart: 5,
        selectionEnd: 5,
        key: "a",
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        maxChars: 5,
      })
    ).toBe(true);

    // Non-printable keys (Backspace, ArrowLeft) and shortcuts (Cmd+C) do not trigger warning
    expect(
      wouldKeystrokeOverflow({
        currentValue: "12345",
        selectionStart: 5,
        selectionEnd: 5,
        key: "Backspace",
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        maxChars: 5,
      })
    ).toBe(false);
    expect(
      wouldKeystrokeOverflow({
        currentValue: "12345",
        selectionStart: 5,
        selectionEnd: 5,
        key: "c",
        ctrlKey: false,
        metaKey: true,
        altKey: false,
        maxChars: 5,
      })
    ).toBe(false);

    // Typing over highlighted text replaces selection instead of overflowing
    expect(
      wouldKeystrokeOverflow({
        currentValue: "12345",
        selectionStart: 2,
        selectionEnd: 4,
        key: "a",
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        maxChars: 5,
      })
    ).toBe(false);

    // Sanity check positive limits
    for (const val of Object.values(AI_INPUT_LIMITS)) {
      expect(val).toBeGreaterThan(0);
    }
  });
});
