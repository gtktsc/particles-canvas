import { describe, expect, it } from "vitest";
import { getShortcutAction, isInteractiveTarget } from "@/features/simulation/model/keyboard";

const page = { inControl: false, onCanvas: false };
const canvas = { inControl: false, onCanvas: true };
const control = { inControl: true, onCanvas: false };

describe("keyboard shortcuts", () => {
  it("maps the global shortcuts", () => {
    expect(getShortcutAction({ key: " " }, page)).toBe("togglePause");
    expect(getShortcutAction({ key: "k" }, page)).toBe("togglePause");
    expect(getShortcutAction({ key: "." }, page)).toBe("step");
    expect(getShortcutAction({ key: "R" }, page)).toBe("reset");
  });

  it("ignores every key while focus is in a form control", () => {
    for (const key of [" ", ".", "r", "ArrowUp", "w"]) {
      expect(getShortcutAction({ key }, control), key).toBeNull();
    }
  });

  it("leaves browser and OS shortcuts alone", () => {
    expect(getShortcutAction({ ctrlKey: true, key: "r" }, page)).toBeNull();
    expect(getShortcutAction({ key: "r", metaKey: true }, page)).toBeNull();
    expect(getShortcutAction({ altKey: true, key: " " }, page)).toBeNull();
  });

  it("does not repeat pause or reset while a key is held", () => {
    expect(getShortcutAction({ key: " ", repeat: true }, page)).toBeNull();
    expect(getShortcutAction({ key: "r", repeat: true }, page)).toBeNull();
    expect(getShortcutAction({ key: ".", repeat: true }, page)).toBe("step");
  });

  it("keeps arrows and W/S for page scrolling unless the canvas has focus", () => {
    expect(getShortcutAction({ key: "ArrowUp" }, page)).toBeNull();
    expect(getShortcutAction({ key: "w" }, page)).toBeNull();
    expect(getShortcutAction({ key: "ArrowUp" }, canvas)).toBe("selectionNearer");
    expect(getShortcutAction({ key: "ArrowDown" }, canvas)).toBe("selectionFarther");
    expect(getShortcutAction({ key: "W" }, canvas)).toBe("selectionGrow");
    expect(getShortcutAction({ key: "s" }, canvas)).toBe("selectionShrink");
  });

  it("detects interactive targets through closest()", () => {
    const inside = { closest: (selector: string) => (selector.includes("input") ? {} : null) };
    const outside = { closest: () => null };

    expect(isInteractiveTarget(inside as unknown as EventTarget)).toBe(true);
    expect(isInteractiveTarget(outside as unknown as EventTarget)).toBe(false);
    expect(isInteractiveTarget(null)).toBe(false);
    expect(isInteractiveTarget({} as EventTarget)).toBe(false);
  });
});
