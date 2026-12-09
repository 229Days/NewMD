/**
 * Exporting the document as Markdown in a zip (ADR-0005 §2.11).
 *
 * `packages/export` proves what goes into the archive. What is untested there
 * is the seam the reader meets: the name the dialog offers, the extension
 * filter, the fact that this is the one export that writes *bytes*, and what
 * the archive is called when the document has never been saved. And, as with
 * every export, what the reader is told when the archive could not carry
 * everything.
 *
 * The archive's *contents* are not asserted here: `packages/export` owns that
 * layout and tests it entry by entry. This file stops where the app meets the
 * platform — what the dialog offered, that bytes (not text) went to the file
 * the reader named, and what the reader is told. The zip signature is checked
 * because this is the one export that writes bytes, and a text write of a zip
 * would fail at the far end of the delivery rather than here.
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
import { handleExportMarkdown } from "../src/actions";
import { TitleBar } from "../src/components/TitleBar";
import { useHotkeys } from "../src/hooks/useAppHooks";
import { fakePlatform } from "./helpers/platform";

const DOC_PATH = "/ws/notes/todo.md";
const MARKDOWN = "# Todo\n\nBuy milk.\n\n![map](./assets/map.png)\n";
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);

/** What the save dialog hands back; `null` is a cancelled dialog. */
let chosen: string | null = "/ws/notes/todo.zip";
/** Every name and filter the dialog was opened with. */
let asked: { defaultName: string; extensions: string[] }[] = [];
/** Every file the export wrote through the binary door. */
let written: { path: string; bytes: Uint8Array }[] = [];
/** Whether reading the document's pictures works. */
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

/** The four bytes every zip begins with, whatever is inside it. */
const ZIP_SIGNATURE = [0x50, 0x4b, 0x03, 0x04];

/** The bytes the export wrote, checked to be an archive rather than text. */
function writtenArchive(): Uint8Array {
  const first = written[0];
  if (first === undefined) throw new Error("nothing was written");
  expect(Array.from(first.bytes.subarray(0, 4))).toEqual(ZIP_SIGNATURE);
  return first.bytes;
}

beforeEach(async () => {
  chosen = "/ws/notes/todo.zip";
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

describe("exporting the document as Markdown", () => {
  it("writes one archive, offered under the document's name", async () => {
    await act(async () => {
      await handleExportMarkdown();
    });

    expect(asked).toEqual([{ defaultName: "todo.zip", extensions: ["zip"] }]);
    expect(written).toHaveLength(1);
    expect(written[0]!.path).toBe("/ws/notes/todo.zip");
    expect(writtenArchive().length).toBeGreaterThan(0);
    expect(useUi.getState().toast?.kind).toBe("success");
  });

  it("says which pictures the archive could not carry", async () => {
    picturesReadable = false;

    await act(async () => {
      await handleExportMarkdown();
    });

    // The archive is still written and still the document; the report is the
    // only difference, and it is what the reader is told.
    expect(written).toHaveLength(1);
    expect(useUi.getState().toast?.kind).toBe("info");
    expect(useUi.getState().toast?.message).toContain("1");
  });

  it("names an archive for a document that has never been saved", async () => {
    useEditor.getState().newDocument();
    useEditor.getState().updateContent("# Draft\n");

    await act(async () => {
      await handleExportMarkdown();
    });

    expect(asked[0]!.defaultName).toBe("Untitled.zip");
    expect(writtenArchive().length).toBeGreaterThan(0);
  });

  it("writes nothing when the dialog is cancelled", async () => {
    chosen = null;

    await act(async () => {
      await handleExportMarkdown();
    });

    expect(asked).toHaveLength(1);
    expect(written).toEqual([]);
    expect(useUi.getState().toast).toBeNull();
  });

  it("says so when the archive cannot be written", async () => {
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
      await handleExportMarkdown();
    });

    await waitFor(() => {
      expect(useUi.getState().toast?.kind).toBe("error");
    });
    expect(useUi.getState().toast?.message).toContain(t("actions.exportMarkdown"));
  });
});

describe("reaching the Markdown export", () => {
  it("runs from the shortcut", async () => {
    function Rig() {
      useHotkeys();
      return null;
    }
    render(<Rig />);

    await act(async () => {
      fireEvent.keyDown(document.body, {
        key: "m",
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
    fireEvent.click(await screen.findByRole("menuitem", { name: t("export.markdown") }));

    await waitFor(() => {
      expect(written).toHaveLength(1);
    });
  });
});
