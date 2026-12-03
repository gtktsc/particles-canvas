export type ShortcutAction =
  | "reset"
  | "selectionFarther"
  | "selectionGrow"
  | "selectionNearer"
  | "selectionShrink"
  | "step"
  | "togglePause";

export type ShortcutKeyEvent = {
  altKey?: boolean;
  ctrlKey?: boolean;
  key: string;
  metaKey?: boolean;
  repeat?: boolean;
};

export type ShortcutContext = {
  /** Focus is in a form control, button, link or dialog: leave the key alone. */
  inControl: boolean;
  /** Focus is on the canvas itself (arrow keys and W/S act on the selection box). */
  onCanvas: boolean;
};

/**
 * Elements whose own keyboard behavior must win over the shortcuts (typing,
 * slider arrows, Space on buttons and switches, anything in a dialog).
 */
export const INTERACTIVE_TARGET_SELECTOR = [
  "input",
  "select",
  "textarea",
  "button",
  "a[href]",
  "summary",
  '[contenteditable]:not([contenteditable="false"])',
  '[role="button"]',
  '[role="checkbox"]',
  '[role="combobox"]',
  '[role="dialog"]',
  '[role="listbox"]',
  '[role="menu"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[role="radio"]',
  '[role="radiogroup"]',
  '[role="slider"]',
  '[role="spinbutton"]',
  '[role="switch"]',
  '[role="tab"]',
  '[role="textbox"]',
].join(", ");

export function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!target || typeof (target as Element).closest !== "function") {
    return false;
  }

  return (target as Element).closest(INTERACTIVE_TARGET_SELECTOR) !== null;
}

/** Maps a key press to a simulation shortcut, or `null` to let it through. */
export function getShortcutAction(
  event: ShortcutKeyEvent,
  { inControl, onCanvas }: ShortcutContext
): ShortcutAction | null {
  if (inControl || event.altKey || event.ctrlKey || event.metaKey) {
    return null;
  }

  switch (event.key) {
    case " ":
    case "k":
    case "K":
      return event.repeat ? null : "togglePause";
    case ".":
      return "step";
    case "r":
    case "R":
      return event.repeat ? null : "reset";
    default:
      break;
  }

  if (!onCanvas) {
    return null;
  }

  switch (event.key) {
    case "ArrowUp":
      return "selectionNearer";
    case "ArrowDown":
      return "selectionFarther";
    case "w":
    case "W":
      return "selectionGrow";
    case "s":
    case "S":
      return "selectionShrink";
    default:
      return null;
  }
}
