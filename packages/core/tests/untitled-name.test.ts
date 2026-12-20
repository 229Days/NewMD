import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { initI18n, resetI18n, setLocale } from "../src/i18n";
import { useEditor } from "../src/stores/editor";

describe("untitled document names", () => {
  beforeEach(() => {
    useEditor.setState({ tabs: [], activeIndex: -1, doc: null });
  });

  afterEach(() => {
    resetI18n();
    useEditor.setState({ tabs: [], activeIndex: -1, doc: null });
  });

  it("uses the active interface language for a new document's name", async () => {
    await initI18n("zh-CN");
    useEditor.getState().newDocument();
    expect(useEditor.getState().doc?.fileName).toMatch(/^未命名(?:-\d+)?\.md$/);

    await setLocale("en-US");
    useEditor.getState().newDocument();
    expect(useEditor.getState().doc?.fileName).toMatch(/^Untitled(?:-\d+)?\.md$/);
  });
});
