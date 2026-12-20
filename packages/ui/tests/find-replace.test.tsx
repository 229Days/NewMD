/**
 * Enter in the find box (blind-test B-01).
 *
 * It used to run Replace because the wrapper compared `event.currentTarget`
 * with the find input — currentTarget is always the wrapper, never the input —
 * so typing a query and pressing Enter silently replaced the match with the
 * empty replacement. Enter belongs to the field that has focus: the find box
 * seeks, the replacement box replaces, and a button keeps its own click.
 */
// @vitest-environment jsdom
import {
  DEFAULT_SETTINGS,
  initI18n,
  resetI18n,
  resetPlatform,
  setPlatform,
  t,
  useEditor,
  useSettings,
  useUi,
} from "@newmd/core";
import type { MarkdownSurface } from "@newmd/core/editor";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FindReplace } from "../src/components/FindReplace";
import { EditorPane } from "../src/components/EditorPane";
import { fakePlatform } from "./helpers/platform";

const DOC = "FINDTEST alpha beta gamma FINDTEST";

function mountBar() {
  const surface = {
    findNext: vi.fn(() => ({ from: 9, to: 14 })),
    findPrevious: vi.fn(() => null),
    replace: vi.fn(),
    replaceAll: vi.fn(() => 0),
    focus: vi.fn(),
  } as unknown as MarkdownSurface;
  const surfaceRef = createRef<MarkdownSurface>();
  surfaceRef.current = surface;
  render(<FindReplace surfaceRef={surfaceRef} />);
  return {
    surface,
    input: screen.getByLabelText(t("find.placeholder")),
    replacement: screen.getByLabelText(t("find.replacePlaceholder")),
  };
}

beforeEach(async () => {
  await initI18n();
  setPlatform(fakePlatform());
  useSettings.setState({ settings: { ...DEFAULT_SETTINGS }, loaded: true });
  useUi.setState({ findOpen: true });
  while (useEditor.getState().tabs.length > 0) useEditor.getState().closeTab(0);
  useEditor.getState().newDocument();
  useEditor.getState().updateContent(DOC);
});

afterEach(() => {
  cleanup();
  resetI18n();
  resetPlatform();
});

describe("enter in the find/replace bar", () => {
  it("moves to the next match instead of replacing the current one", () => {
    const { surface, input } = mountBar();

    fireEvent.change(input, { target: { value: "alpha" } });
    expect(surface.findNext).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(input, { key: "Enter" });

    expect(surface.findNext).toHaveBeenCalledTimes(2);
    expect(surface.findNext).toHaveBeenLastCalledWith({ query: "alpha", caseSensitive: false });
    expect(surface.replace).not.toHaveBeenCalled();
    expect(surface.replaceAll).not.toHaveBeenCalled();
  });

  it("keeps Shift+Enter as the previous match", () => {
    const { surface, input } = mountBar();
    fireEvent.change(input, { target: { value: "alpha" } });

    fireEvent.keyDown(input, { key: "Enter", shiftKey: true });

    expect(surface.findPrevious).toHaveBeenCalledWith({ query: "alpha", caseSensitive: false });
    expect(surface.replace).not.toHaveBeenCalled();
  });

  it("still replaces when Enter is pressed in the replacement field", () => {
    const { surface, input, replacement } = mountBar();
    fireEvent.change(input, { target: { value: "alpha" } });
    fireEvent.change(replacement, { target: { value: "ALPHA" } });

    fireEvent.keyDown(replacement, { key: "Enter" });

    expect(surface.replace).toHaveBeenCalledTimes(1);
    expect(surface.replace).toHaveBeenCalledWith({
      query: "alpha",
      replacement: "ALPHA",
      caseSensitive: false,
    });
    expect(surface.findNext).toHaveBeenCalledTimes(1);
  });

  it("leaves the real editor's text unchanged when Enter confirms a search", async () => {
    useUi.setState({ mode: "source", findOpen: true });
    render(<EditorPane />);
    await waitFor(() => {
      expect(document.querySelector("[contenteditable]")).toBeTruthy();
    });
    const input = screen.getByLabelText(t("find.placeholder"));

    fireEvent.change(input, { target: { value: "alpha" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30));
    });

    expect(useEditor.getState().doc?.content).toBe(DOC);
  });
});
