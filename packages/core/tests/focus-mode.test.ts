/**
 * Focus mode and typewriter mode on both engines (ADR-0005 §2.12).
 *
 * Both are about where the eye is, so the honest split is the usual one: the
 * part that is a document or DOM fact is asserted here, and the part that is a
 * scroll position is not, because jsdom has no layout to scroll. What can be
 * checked is that the mode reaches the engine at all — an attribute the CSS
 * hangs off, a decoration on the block the caret is in — and that turning it
 * on changes nothing about the document.
 *
 * The scroll itself is on the manual checklist, next to the other things a
 * layout-less environment cannot answer.
 */
// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { createSourceEditor } from "../src/editor/codemirror";
import type { MarkdownEditorHandle, MarkdownEditorOptions } from "../src/editor/handle";
import { createWysiwygEditor } from "../src/editor/wysiwyg";
import { DEFAULT_HOTKEYS, HOTKEY_ACTIONS, chordOfEvent, normalizeChord } from "../src/hotkeys";

const cleanups: (() => void | Promise<void>)[] = [];

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

async function mount(
  create: (options: MarkdownEditorOptions) => MarkdownEditorHandle | Promise<MarkdownEditorHandle>,
  extra: Partial<MarkdownEditorOptions> = {},
): Promise<{ handle: MarkdownEditorHandle; host: HTMLElement }> {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const handle = await create({
    parent: host,
    doc: "# One\n\nTwo\n",
    onChange: () => {},
    ...extra,
  });
  cleanups.push(
    () => handle.destroy(),
    () => host.remove(),
  );
  return { handle, host };
}

const engines = [
  // The class each engine decorates the caret's block with; the mode attribute
  // itself is shared, because it is what the CSS hangs off.
  ["source mode", createSourceEditor, ".cm-focus-line"],
  ["WYSIWYG", createWysiwygEditor, ".newmd-focus-block"],
] as const;

describe.each(engines)("focus mode on the %s surface", (_name, create, marker) => {
  it("marks the block the caret is in when mounted with the mode on", async () => {
    const { host } = await mount(create, { focusMode: true });

    expect(host.querySelector("[data-focus-mode]")).not.toBeNull();
    expect(host.querySelector(marker)).not.toBeNull();
  });

  it("leaves the editor alone until the mode is asked for", async () => {
    const { handle, host } = await mount(create);

    expect(host.querySelector("[data-focus-mode]")).toBeNull();
    handle.setFocusMode(true);
    expect(host.querySelector("[data-focus-mode]")).not.toBeNull();
    handle.setFocusMode(false);
    expect(host.querySelector("[data-focus-mode]")).toBeNull();
  });

  it("is a way of looking, not an edit", async () => {
    const seen: string[] = [];
    const { handle } = await mount(create, { onChange: (text) => seen.push(text) });
    const before = handle.getContent();

    handle.setFocusMode(true);
    handle.setTypewriterMode(true);
    handle.setTypewriterMode(false);

    expect(seen).toEqual([]);
    expect(handle.getContent()).toBe(before);
  });
});

describe("the focus and typewriter shortcuts", () => {
  it("are the bare function keys Typora readers already have", () => {
    const focus = HOTKEY_ACTIONS.find((action) => action.id === "focusMode");
    const typewriter = HOTKEY_ACTIONS.find((action) => action.id === "typewriterMode");

    expect(focus?.defaultBinding).toBe("F8");
    expect(typewriter?.defaultBinding).toBe("F9");
    // A bare function key is a chord with no modifiers, which is why it has to
    // be readable without one: the dispatcher used to require Mod.
    expect(normalizeChord("F8")).toBe("F8");
    expect(
      chordOfEvent({ key: "F8", ctrlKey: false, metaKey: false, shiftKey: false, altKey: false }),
    ).toBe("F8");
    // And it lands in the settings the panel and the dispatcher read.
    expect(DEFAULT_HOTKEYS.focusMode).toBe("F8");
    expect(DEFAULT_HOTKEYS.typewriterMode).toBe("F9");
  });
});
