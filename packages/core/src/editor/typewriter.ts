/**
 * Typewriter mode's one piece of arithmetic (ADR-0005 §2.12).
 *
 * Both engines can say where the caret is on screen and which element scrolls;
 * neither knows how to turn those two facts into "the caret belongs in the
 * middle". That is all this module does, so the two surfaces centre the same
 * way rather than each growing its own slightly different rule.
 *
 * It is a scroll position, not content: nothing here touches a document, and
 * the whole thing is invisible to a layout-less environment — jsdom reports no
 * caret coordinates and no scroll size, so the calls become no-ops there and
 * the behaviour itself is on the manual checklist.
 */

/** A caret's vertical extent on screen, as `coordsAtPos` reports it. */
export interface CaretBox {
  top: number;
  bottom: number;
}

/**
 * Move `scroller` so the caret sits in the middle of its viewport.
 *
 * `scrollTop` is adjusted by the difference between where the caret is and
 * where the middle is, which also makes small moves small — a reader editing
 * near the centre sees the page stay still instead of recentring on every key.
 */
export function centerOnCaret(scroller: HTMLElement, caret: CaretBox): void {
  const box = scroller.getBoundingClientRect();
  const middle = box.top + scroller.clientHeight / 2;
  const line = (caret.top + caret.bottom) / 2;
  scroller.scrollTop += line - middle;
}

/**
 * The nearest ancestor that scrolls, or null when there is none.
 *
 * WYSIWYG has no scroller of its own (ADR-0005 §3): the pane scrolls, so the
 * element to move is the app's host, found by walking up rather than by asking
 * a caller to pass it in — the editor does not know the app's layout, and the
 * app should not have to know the engine's.
 */
export function scrollParentOf(element: HTMLElement): HTMLElement | null {
  let node = element.parentElement;
  while (node !== null) {
    const overflow = getComputedStyle(node).overflowY;
    if (overflow === "auto" || overflow === "scroll") return node;
    node = node.parentElement;
  }
  return null;
}
