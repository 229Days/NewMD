/**
 * Exporting the document as DOCX (ADR-0005 §2.10, §2.14).
 *
 * `packages/export` proves what is inside the file. This file is about the
 * seam: the name and filter the dialog offers, bytes reaching the path the
 * reader chose, the two ways in, and what the reader is told when a picture
 * stayed behind. The archive's layout is not asserted here for the same reason
 * as the Markdown export — ui does not learn a format it does not write.
 */
// @vitest-environment jsdom
import {
  DEFAULT_SETTINGS,
  initI18n,
  pathExtension,
  pathFileName,
  pathJoin,
  pathParent,
  resetI18n,
  resetPlatform,
  setPlatform,
  t,
  useEditor,
  useSettings,
  useUi,
} from "@newmd/core";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { handleExportDocx } from "../src/actions";
import { TitleBar } from "../src/components/TitleBar";
import { useHotkeys } from "../src/hooks/useAppHooks";
import { fakePlatform } from "./helpers/platform";

const DOC_PATH = "/ws/notes/todo.md";
const MARKDOWN = "# Todo\n\nBuy milk.\n\n![map](./assets/map.png)\n";
const PNG = Uint8Array.from(
  atob(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  ),
  (character) => character.charCodeAt(0),
);

let chosen: string | null = "/ws/notes/todo.docx";
let asked: { defaultName: string; extensions: string[] }[] = [];
let written: { path: string; bytes: Uint8Array }[] = [];
let picturesReadable = true;

function installPlatform(): void {
  setPlatform({
    ...fakePlatform(),
    pickSavePath: async (defaultName, filters) => {
      asked.push({
        defaultName,
        extensions: (filters ?? []).flatMap((filter) => filter.extensions),
      });
      return chosen;
    },
    readTextFile: async (path) => ({ path, content: MARKDOWN, modifiedAt: 1 }),
    readBinaryFile: async (path) => {
      if (!picturesReadable) throw new Error(`no such file: ${path}`);
      return PNG;
    },
    writeBinaryFile: async (path, bytes) => {
      written.push({ path, bytes });
      return { path, modifiedAt: 0 };
    },
    pathJoin,
    pathParent,
    pathFileName,
    pathExtension,
  });
}

const ZIP_SIGNATURE = [0x50, 0x4b, 0x03, 0x04];

function writtenDocument(): Uint8Array {
  const first = written[0];
  if (first === undefined) throw new Error("nothing was written");
  expect(Array.from(first.bytes.subarray(0, 4))).toEqual(ZIP_SIGNATURE);
  return first.bytes;
}

beforeEach(async () => {
  chosen = "/ws/notes/todo.docx";
  asked = [];
  written = [];
  picturesReadable = true;
  await initI18n();
  installPlatform();
  useSettings.setState({ settings: { ...DEFAULT_SETTINGS }, loaded: true });
  useUi.setState({ mode: "wysiwyg", theme: "light", toast: null });
  while (useEditor.getState().tabs.length > 0) useEditor.getState().closeTab(0);
  await useEditor.getState().openPath(DOC_PATH);
});

afterEach(() => {
  cleanup();
  resetI18n();
  resetPlatform();
});

describe("exporting the document as DOCX", () => {
  it("writes the Word document where the reader said", async () => {
    await act(async () => {
      await handleExportDocx();
    });

    expect(asked).toEqual([{ defaultName: "todo.docx", extensions: ["docx"] }]);
    expect(written).toHaveLength(1);
    expect(written[0]!.path).toBe("/ws/notes/todo.docx");
    expect(writtenDocument().length).toBeGreaterThan(0);
    expect(useUi.getState().toast?.kind).toBe("success");
  });

  it("says which pictures the file could not carry", async () => {
    picturesReadable = false;

    await act(async () => {
      await handleExportDocx();
    });

    expect(written).toHaveLength(1);
    expect(useUi.getState().toast?.kind).toBe("info");
    expect(useUi.getState().toast?.message).toContain("1");
  });

  it("names the file for a document that has never been saved", async () => {
    useEditor.getState().newDocument();
    useEditor.getState().updateContent("# Draft\n");

    await act(async () => {
      await handleExportDocx();
    });

    expect(asked[0]!.defaultName).toBe("Untitled.docx");
    expect(writtenDocument().length).toBeGreaterThan(0);
  });

  it("writes nothing when the dialog is cancelled", async () => {
    chosen = null;

    await act(async () => {
      await handleExportDocx();
    });

    expect(asked).toHaveLength(1);
    expect(written).toEqual([]);
    expect(useUi.getState().toast).toBeNull();
  });

  it("says so when the document cannot be written", async () => {
    setPlatform({
      ...fakePlatform(),
      pickSavePath: async () => chosen,
      readTextFile: async (path) => ({ path, content: MARKDOWN, modifiedAt: 1 }),
      readBinaryFile: async () => PNG,
      writeBinaryFile: async () => {
        throw new Error("disk full");
      },
      pathJoin,
      pathParent,
      pathFileName,
      pathExtension,
    });

    await act(async () => {
      await handleExportDocx();
    });

    await waitFor(() => {
      expect(useUi.getState().toast?.kind).toBe("error");
    });
    expect(useUi.getState().toast?.message).toContain(t("actions.exportDocx"));
  });
});

describe("reaching the DOCX export", () => {
  it("runs from the shortcut", async () => {
    function Rig() {
      useHotkeys();
      return null;
    }
    render(<Rig />);

    await act(async () => {
      fireEvent.keyDown(document.body, {
        key: "d",
        ctrlKey: true,
        shiftKey: true,
        altKey: false,
        metaKey: false,
      });
    });

    await waitFor(() => {
      expect(written).toHaveLength(1);
    });
  });

  it("runs from the toolbar's export menu", async () => {
    render(<TitleBar />);

    fireEvent.click(screen.getByRole("button", { name: t("titleBar.export") }));
    fireEvent.click(await screen.findByRole("menuitem", { name: t("export.docx") }));

    await waitFor(() => {
      expect(written).toHaveLength(1);
    });
  });
});
