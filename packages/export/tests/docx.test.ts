/**
 * The DOCX export (ADR-0005 §2.10).
 *
 * A `.docx` is a zip of XML, which is what makes this testable at all: the
 * questions that matter — did the heading become a heading, did the link keep
 * its target, is the picture inside the file — are answered by unzipping the
 * result and reading `word/document.xml` rather than by opening Word. What the
 * test cannot answer is whether Word likes the result; that is the manual
 * checklist, and the ADR's second acceptance criterion.
 *
 * Two things are pinned here because the ADR could not verify them when it was
 * written: which image formats `ImageRun` accepts (the day-one minimal test it
 * asked for), and what a Mermaid fence does when there is no canvas to
 * rasterize on — jsdom has none, so the fallback is the only branch that can
 * run in this environment, and the successful draw is on the manual list.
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
import { renderDocumentDocx } from "../src/index";

const DOC_PATH = "/ws/notes/todo.md";

/** A real 1×1 PNG: bytes a Word picture can actually be made of. */
const PNG = Uint8Array.from(
  atob(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  ),
  (character) => character.charCodeAt(0),
);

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

function partOf(files: Record<string, Uint8Array>, name: string): string {
  const part = files[name];
  if (part === undefined) throw new Error(`no ${name} in the archive`);
  return new TextDecoder().decode(part);
}

/** One export's parts, and the document XML every assertion starts from. */
async function exportDocx(markdown: string, docPath: string | undefined = DOC_PATH) {
  const result = await renderDocumentDocx(markdown, { title: "todo", docPath });
  const files = unzipSync(result.bytes);
  return { ...result, files, xml: partOf(files, "word/document.xml") };
}

beforeEach(() => {
  disk = { "/ws/notes/assets/map.png": PNG };
  asked = [];
  setPlatform(fakePlatform());
});

afterEach(() => {
  resetPlatform();
});

describe("exporting the document as DOCX", () => {
  it("writes a document with the body in it", async () => {
    const { files, xml, report } = await exportDocx("# One\n\nBuy milk.\n");

    expect(files["word/document.xml"]).toBeDefined();
    expect(xml).toContain("Buy milk.");
    // A heading is a style, not a large bold paragraph: that is what lets Word's
    // navigation pane and table of contents see it.
    expect(xml).toContain('w:val="Heading1"');
    expect(report.images).toEqual([]);
    expect(report.diagrams).toEqual([]);
  });

  it("keeps the inline marks as Word's own", async () => {
    const { xml } = await exportDocx("*em* **strong** ~~gone~~ `code`\n");

    expect(xml).toContain("<w:i/>");
    expect(xml).toContain("<w:b/>");
    expect(xml).toContain("<w:strike/>");
    expect(xml).toContain("Consolas");
  });

  it("makes a link a link", async () => {
    const { files, xml } = await exportDocx("[site](https://example.com)\n");

    expect(xml).toContain("<w:hyperlink");
    expect(partOf(files, "word/_rels/document.xml.rels")).toContain('Target="https://example.com"');
  });

  it("numbers a list, and counts from where the document says", async () => {
    const { files, xml } = await exportDocx("- a\n- b\n\n3. three\n4. four\n");

    expect(xml.match(/<w:numPr>/g) ?? []).toHaveLength(4);
    const numbering = partOf(files, "word/numbering.xml");
    expect(numbering).toContain("bullet");
    expect(numbering).toContain("decimal");
    // `3.` is a list that starts at three, not a list of two items that lost
    // its first: the numbering carries the start.
    expect(numbering).toContain('w:start w:val="3"');
  });

  it("starts every independent ordered list from its own start", async () => {
    const { files, xml } = await exportDocx(
      "1. one\n2. two\n\n### another\n\n1. again\n2. still\n\n### third\n\n3) three\n4) four\n",
    );

    const ids = [...xml.matchAll(/<w:numId w:val="(\d+)"\/>/g)].map((match) => match[1]);
    expect(ids).toHaveLength(6);
    expect(ids[2]).toBe(ids[3]);
    expect(ids[4]).toBe(ids[5]);
    expect(ids[2]).not.toBe(ids[0]);
    expect(ids[4]).not.toBe(ids[0]);
    expect(ids[4]).not.toBe(ids[2]);
    expect(partOf(files, "word/numbering.xml")).toContain('w:start w:val="3"');
  });

  it("writes a Word-legal font name rather than the CSS font stack", async () => {
    const result = await renderDocumentDocx("hi\n", {
      title: "todo",
      docPath: DOC_PATH,
      settings: {
        fontFamily: '"Segoe UI", "Microsoft YaHei", system-ui, sans-serif',
        fontSize: 16,
        lineHeight: 1.75,
      },
    });

    const styles = partOf(unzipSync(result.bytes), "word/styles.xml");
    expect(styles).toContain('w:ascii="Segoe UI"');
    expect(styles).not.toContain("system-ui");
    expect(styles).not.toContain("Microsoft YaHei");
  });

  it("draws a table", async () => {
    const { xml } = await exportDocx("| a | b |\n| --- | --- |\n| 1 | 2 |\n");

    expect(xml).toContain("<w:tbl>");
    expect(xml).toContain("a");
    expect(xml).toContain("2");
  });

  it("carries a picture into the file", async () => {
    const { files, xml, report } = await exportDocx("![map](./assets/map.png)\n");

    // One of the four formats `ImageRun` accepts, and the one the ADR asked to
    // pin on day one.
    expect(Object.keys(files).some((name) => name.startsWith("word/media/"))).toBe(true);
    expect(xml).toContain("<w:drawing>");
    expect(report.images).toEqual([]);
  });

  it("leaves out a picture it cannot read, and says so", async () => {
    disk = {};

    const { files, xml, report } = await exportDocx("![map](./assets/map.png)\n");

    expect(Object.keys(files).some((name) => name.startsWith("word/media/"))).toBe(false);
    expect(report.images).toEqual([{ url: "./assets/map.png", reason: "unreadable" }]);
    // The alt text is what the reader gets instead of a hole.
    expect(xml).toContain("map");
  });

  it("refuses a picture format Word cannot embed", async () => {
    // `ImageRun` takes png / jpg / gif / bmp (docx 9.16) — nothing else. This is
    // the day-one test ADR §2.10 asked for: a webp is readable and still cannot
    // be put in the file, and saying "unreadable" about it would be a lie.
    disk = { "/ws/notes/assets/map.webp": PNG };

    const { files, report } = await exportDocx("![map](./assets/map.webp)\n");

    expect(Object.keys(files).some((name) => name.startsWith("word/media/"))).toBe(false);
    expect(report.images).toEqual([{ url: "./assets/map.webp", reason: "unsupported" }]);
  });

  it("writes a formula as its source", async () => {
    const { xml } = await exportDocx("$E=mc^2$\n\n$$\na^2 + b^2\n$$\n");

    expect(xml).toContain("E=mc^2");
    expect(xml).toContain("a^2 + b^2");
  });

  it("keeps a footnote as a Word footnote", async () => {
    const { files, xml } = await exportDocx("Text[^a]\n\n[^a]: A note.\n");

    expect(xml).toContain("<w:footnoteReference");
    expect(partOf(files, "word/footnotes.xml")).toContain("A note.");
  });

  it("shows a task item as the box it would be", async () => {
    const { xml } = await exportDocx("- [x] done\n- [ ] todo\n");

    expect(xml).toContain("☑");
    expect(xml).toContain("☐");
  });

  it("keeps a diagram's source when it cannot be drawn here", async () => {
    // No canvas under jsdom, so the rasterizer cannot run. The source stays,
    // and the report says the document is not the drawn one.
    const { xml, report } = await exportDocx("```mermaid\ngraph TD; A-->B\n```\n");

    expect(xml).toContain("graph TD");
    expect(report.diagrams).toEqual(["graph TD; A-->B"]);
  });

  it("carries a picture the document already holds", async () => {
    const base64 = btoa(String.fromCharCode(...PNG));

    const { files, report } = await exportDocx(`![dot](data:image/png;base64,${base64})\n`);

    expect(Object.keys(files).some((name) => name.startsWith("word/media/"))).toBe(true);
    expect(report.images).toEqual([]);
    // Nothing to read: the bytes were in the document.
    expect(asked).toEqual([]);
  });

  it("keeps front matter as the lines it was written as", async () => {
    const { xml } = await exportDocx("---\ntitle: Hello\n---\n\nBody\n");

    expect(xml).toContain("title: Hello");
  });
});
