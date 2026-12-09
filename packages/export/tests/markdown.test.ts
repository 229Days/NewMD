/**
 * The Markdown export: the document, its pictures, one zip (ADR-0005 §2.11).
 *
 * Unlike the other backends this one writes no markup at all — the Markdown is
 * passed through byte for byte, because a document that came out of this app
 * should go into the archive exactly as it lives on disk. What the archive
 * adds is the thing a `.md` cannot carry by itself: the pictures it points at,
 * stored at the same relative paths so the extracted file still finds them.
 *
 * That makes the archive's *layout* the deliverable, so the tests unzip it and
 * assert entries rather than searching the bytes. The one thing they cannot
 * check is whether a Markdown renderer draws it; that is the round-trip gate's
 * job and the manual checklist's, not this file's.
 */
// @vitest-environment jsdom
import {
  pathExtension,
  pathFileName,
  pathJoin,
  pathParent,
  resetPlatform,
  setPlatform,
  type PlatformAdapter,
} from "@newmd/core";
import { unzipSync } from "fflate";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { renderDocumentMarkdown } from "../src/index";

const DOC_PATH = "/ws/notes/todo.md";
const MARKDOWN = "# Todo\n\nBuy milk.\n\n![map](./assets/map.png)\n";

/** Eight bytes that make a file a PNG, and are the point of storing them. */
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x01, 0x02, 0x03]);

let disk: Record<string, Uint8Array> = {};
let asked: string[] = [];

function fakePlatform(): PlatformAdapter {
  const unused = (): never => {
    throw new Error("not used by an export");
  };
  return {
    kind: "browser",
    pickFolder: unused,
    pickFile: unused,
    pickSavePath: unused,
    listDir: unused,
    readTextFile: unused,
    writeTextFile: unused,
    writeBinaryFile: unused,
    createDir: unused,
    renamePath: unused,
    removePath: unused,
    pathExists: unused,
    readBinaryFile: async (path) => {
      asked.push(path);
      const bytes = disk[path];
      if (bytes === undefined) throw new Error(`no such file: ${path}`);
      return bytes;
    },
    pathJoin,
    pathParent,
    pathFileName,
    pathExtension,
    readAppData: async () => null,
    writeAppData: async () => {},
    deleteAppData: async () => {},
  } satisfies PlatformAdapter;
}

/** The archive, read back the way the recipient's unzip tool would read it. */
function entries(bytes: Uint8Array): Record<string, Uint8Array> {
  return unzipSync(bytes);
}

function textOf(archive: Record<string, Uint8Array>, name: string): string {
  return new TextDecoder().decode(archive[name]);
}

beforeEach(() => {
  // The picture sits beside the document, under `assets/`.
  disk = { "/ws/notes/assets/map.png": PNG };
  asked = [];
  setPlatform(fakePlatform());
});

afterEach(() => {
  resetPlatform();
});

describe("exporting the document as a zip", () => {
  it("puts the document in the archive, byte for byte", async () => {
    const { bytes, report } = await renderDocumentMarkdown("# Todo\n\nBuy milk.\n", {
      fileName: "todo.md",
    });
    const archive = entries(bytes);

    expect(Object.keys(archive)).toEqual(["todo.md"]);
    expect(textOf(archive, "todo.md")).toBe("# Todo\n\nBuy milk.\n");
    expect(report.images).toEqual([]);
  });

  it("carries a picture at the path the document names", async () => {
    const { bytes, report } = await renderDocumentMarkdown(MARKDOWN, {
      fileName: "todo.md",
      docPath: DOC_PATH,
    });
    const archive = entries(bytes);

    expect(Object.keys(archive).sort()).toEqual(["assets/map.png", "todo.md"]);
    expect(archive["assets/map.png"]).toEqual(PNG);
    // The reason the archive exists: the document inside is the one on disk,
    // still pointing at `./assets/map.png`.
    expect(textOf(archive, "todo.md")).toBe(MARKDOWN);
    expect(report.images).toEqual([]);
  });

  it("carries a picture once, however many times the document names it", async () => {
    const twice = "![a](./assets/map.png)\n\n![b](./assets/map.png)\n";

    const { bytes } = await renderDocumentMarkdown(twice, {
      fileName: "todo.md",
      docPath: DOC_PATH,
    });

    expect(Object.keys(entries(bytes)).sort()).toEqual(["assets/map.png", "todo.md"]);
    expect(asked).toEqual(["/ws/notes/assets/map.png"]);
  });

  it("leaves out a picture it cannot read, and says so", async () => {
    disk = {};

    const { bytes, report } = await renderDocumentMarkdown(MARKDOWN, {
      fileName: "todo.md",
      docPath: DOC_PATH,
    });

    expect(Object.keys(entries(bytes))).toEqual(["todo.md"]);
    expect(report.images).toEqual([{ url: "./assets/map.png", reason: "unreadable" }]);
  });

  it("does not fetch a picture from a server", async () => {
    const remote = "![logo](https://example.com/logo.png)\n";

    const { bytes, report } = await renderDocumentMarkdown(remote, {
      fileName: "todo.md",
      docPath: DOC_PATH,
    });

    expect(Object.keys(entries(bytes))).toEqual(["todo.md"]);
    expect(report.images).toEqual([{ url: "https://example.com/logo.png", reason: "remote" }]);
    expect(asked).toEqual([]);
  });

  it("has no folder to resolve against for a document never saved", async () => {
    const { bytes, report } = await renderDocumentMarkdown(MARKDOWN, { fileName: "Untitled.md" });

    expect(Object.keys(entries(bytes))).toEqual(["Untitled.md"]);
    expect(report.images).toEqual([{ url: "./assets/map.png", reason: "unresolved" }]);
    expect(asked).toEqual([]);
  });

  it("leaves out a picture that lives above the document's folder", async () => {
    // A zip entry spelled `../shared/logo.png` escapes the folder it is
    // extracted into, and unzip tools refuse it or write outside. The document
    // keeps its path; the archive simply cannot carry that one.
    disk = { "/ws/shared/logo.png": PNG };
    const above = "![logo](../shared/logo.png)\n";

    const { bytes, report } = await renderDocumentMarkdown(above, {
      fileName: "todo.md",
      docPath: DOC_PATH,
    });

    expect(Object.keys(entries(bytes))).toEqual(["todo.md"]);
    expect(report.images).toEqual([{ url: "../shared/logo.png", reason: "outside" }]);
  });

  it("says nothing about a picture the document already carries", async () => {
    const inline = "![dot](data:image/png;base64,iVBORw0KGgo=)\n";

    const { bytes, report } = await renderDocumentMarkdown(inline, {
      fileName: "todo.md",
      docPath: DOC_PATH,
    });

    expect(Object.keys(entries(bytes))).toEqual(["todo.md"]);
    // Already inside the document text: reporting it would be the export
    // calling its own input a problem.
    expect(report.images).toEqual([]);
    expect(asked).toEqual([]);
  });
});
