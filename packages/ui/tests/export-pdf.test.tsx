/**
 * Exporting the document as PDF (ADR-0005 §2.9, §2.14).
 *
 * The PDF backend is the HTML one plus the system's print dialog, so what is
 * untested in `packages/export` — and what this file is about — is the seam:
 * the page that reaches the printer is the same page the HTML export writes,
 * nothing is written to disk on the way there, and both ways in (the menu and
 * the shortcut) end at the same dialog. What the dialog then does with the page
 * — A4 pagination, the 中文 font stack, the reader choosing "Print to PDF" —
 * needs a real WebView and is on the manual checklist.
 *
 * jsdom's `print` is a function that reports itself unimplemented, so each test
 * puts its own where the dialog would open: on the frame's window, which is the
 * one boundary this app owns. The frame is caught as it is inserted, because a
 * frame that is already printing is a frame too late to stub.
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
  type PlatformAdapter,
} from "@newmd/core";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { handleExportPdf } from "../src/actions";
import { TitleBar } from "../src/components/TitleBar";
import { useHotkeys } from "../src/hooks/useAppHooks";
import { fakePlatform } from "./helpers/platform";

const DOC_PATH = "/ws/notes/todo.md";
const MARKDOWN = "# Todo\n\nBuy milk.\n\n![map](./assets/map.png)\n";
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);

/** Every dialog the app opened, though the PDF path should open none. */
let asked: { defaultName: string; extensions: string[] }[] = [];
/** Every file the app wrote, though the PDF path should write none. */
let written: { path: string; content: string }[] = [];

/**
 * Catch each frame as it is inserted and answer for the printer. Returns the
 * pages that would have been printed, in order.
 */
function recordPrints(options: { throws?: boolean } = {}): string[] {
  const printed: string[] = [];
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof HTMLIFrameElement)) continue;
        const frame = node;
        frame.contentWindow!.print = () => {
          if (options.throws) throw new Error("no printer");
          printed.push(frame.srcdoc);
        };
      }
    }
  });
  observer.observe(document.body, { childList: true });
  return printed;
}

/** The page the printer was handed, parsed the way a browser would open it. */
function printedPage(printed: string[]): Document {
  const first = printed[0];
  if (first === undefined) throw new Error("nothing was printed");
  return new DOMParser().parseFromString(first, "text/html");
}

function installPlatform(overrides: Partial<PlatformAdapter> = {}): void {
  setPlatform({
    ...fakePlatform(),
    pickSavePath: async (defaultName, filters) => {
      asked.push({
        defaultName,
        extensions: (filters ?? []).flatMap((filter) => filter.extensions),
      });
      return "/ws/notes/todo.pdf";
    },
    readTextFile: async (path) => ({ path, content: MARKDOWN, modifiedAt: 1 }),
    readBinaryFile: async () => PNG,
    writeTextFile: async (path, content) => {
      written.push({ path, content });
      return { path, modifiedAt: 0 };
    },
    pathJoin,
    pathParent,
    pathFileName,
    pathExtension,
    ...overrides,
  });
}

beforeEach(async () => {
  asked = [];
  written = [];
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
  // Every test ends with the frame gone, and a leftover would make the next
  // one pass for the wrong reason.
  expect(document.querySelectorAll("iframe")).toHaveLength(0);
});

describe("exporting the document as PDF", () => {
  it("prints the page the HTML export writes, without saving one", async () => {
    const printed = recordPrints();

    await act(async () => {
      await handleExportPdf();
    });

    expect(printed).toHaveLength(1);
    const page = printedPage(printed);
    expect(page.title).toBe("todo");
    expect(page.documentElement.getAttribute("data-theme")).toBe("light");
    // The page box and the document's scope both travel; without the second
    // the printed page is a wall of unstyled prose.
    expect(page.querySelectorAll("[data-newmd-document]")).toHaveLength(1);
    expect(page.body.textContent).toContain("Buy milk.");
    expect(page.querySelector("style")?.textContent ?? "").toContain("@page");

    // ADR-0005 §2.9: the file is the dialog's to produce, not the app's. A
    // save dialog here would be the app asking twice for one document.
    expect(asked).toEqual([]);
    expect(written).toEqual([]);
  });

  it("prints a document that has never been saved", async () => {
    useEditor.getState().newDocument();
    useEditor.getState().updateContent("# Draft\n");
    const printed = recordPrints();

    await act(async () => {
      await handleExportPdf();
    });

    expect(printedPage(printed).title).toBe("Untitled");
    expect(printedPage(printed).body.textContent).toContain("Draft");
  });

  it("prints a light page even when the editor is in dark mode", async () => {
    useUi.setState({ theme: "dark" });
    const printed = recordPrints();

    await act(async () => {
      await handleExportPdf();
    });

    const page = printedPage(printed);
    expect(page.documentElement.getAttribute("data-theme")).toBe("light");
    expect(page.body.textContent).toContain("Buy milk.");
  });

  it("says so when the print dialog cannot open", async () => {
    const printed = recordPrints({ throws: true });

    await act(async () => {
      await handleExportPdf();
    });

    await waitFor(() => {
      expect(useUi.getState().toast?.kind).toBe("error");
    });
    expect(useUi.getState().toast?.message).toContain(t("actions.exportPdf"));
    // A failed print is not a failed export that can be retried silently: the
    // reader has to be told the dialog never appeared.
    expect(printed).toEqual([]);
  });

  it("uses the desktop shell's top-level print window when the platform has one", async () => {
    const printed: string[] = [];
    installPlatform({
      printHtml: async (html) => {
        printed.push(html);
      },
    });

    await act(async () => {
      await handleExportPdf();
    });

    expect(printed).toHaveLength(1);
    expect(printed[0]).toContain("data-newmd-document");
    expect(document.querySelectorAll("iframe")).toHaveLength(0);
  });
});

describe("reaching the PDF export", () => {
  it("runs from the shortcut, without the reader finding the menu", async () => {
    const printed = recordPrints();
    function Rig() {
      useHotkeys();
      return null;
    }
    render(<Rig />);

    await act(async () => {
      fireEvent.keyDown(document.body, {
        key: "p",
        ctrlKey: true,
        shiftKey: true,
        altKey: false,
        metaKey: false,
      });
    });

    await waitFor(() => {
      expect(printed).toHaveLength(1);
    });
  });

  it("runs from the toolbar's export menu, beside HTML", async () => {
    const printed = recordPrints();
    render(<TitleBar />);

    fireEvent.click(screen.getByRole("button", { name: t("titleBar.export") }));
    fireEvent.click(await screen.findByRole("menuitem", { name: t("export.pdf") }));

    await waitFor(() => {
      expect(printed).toHaveLength(1);
    });
  });
});
