/**
 * Markdown in, a Word document out (ADR-0005 §2.10).
 *
 * This is the backend with the most structure to lose, so the mapping is to
 * Word's own constructs rather than to formatted text: a heading becomes a
 * heading style (so Word's navigation pane and table of contents see it), a
 * list becomes a numbered list, a link becomes a hyperlink with a target, a
 * footnote becomes a footnote. A `.docx` is a zip of XML, which is why the
 * tests can answer those questions without Word.
 *
 * **What is deliberately a downgrade** (ADR-0005 §2.10). A formula becomes its
 * LaTeX source in a monospaced run: KaTeX produces positioned HTML or MathML,
 * and turning either into OMML is a second typesetting engine. A Mermaid fence
 * becomes a drawn picture when this environment has a canvas — the rasteriser
 * is the same `svg → img → canvas → PNG` chain the ADR chose — and its source
 * when it does not, which is every environment without layout, jsdom included.
 * Both are reported rather than silently degraded.
 *
 * **`docx` is imported when it is used**, not when this module is: it is a few
 * hundred kilobytes, and a reader who exports HTML should not pay for the Word
 * writer. Same shape as KaTeX's stylesheet in core (ADR-0005 §2.6).
 */
import { getPlatform } from "@newmd/core";
import type { AppSettings } from "@newmd/core";
import {
  INLINE_MARKS,
  nodeText,
  parseTransformed,
  renderMermaid,
  type Nodes,
} from "@newmd/core/document";
import { isElsewhereSource, isInlineSource } from "./images";

/** The four image formats `ImageRun` accepts (docx 9.16), pinned by a test. */
type EmbedType = "png" | "jpg" | "gif" | "bmp";

const EMBED_TYPES: Record<string, EmbedType> = {
  png: "png",
  jpg: "jpg",
  jpeg: "jpg",
  gif: "gif",
  bmp: "bmp",
};

const MIME_TYPES: Record<string, EmbedType> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/bmp": "bmp",
};

/** Why a picture is not in the file. */
export type DocxImageReason =
  /** A URL, deliberately not fetched. */
  | "remote"
  /** A relative path with no folder to be relative to: the document is unsaved. */
  | "unresolved"
  /** Resolved to a path, and reading it failed. */
  | "unreadable"
  /** Bytes we have, in a format Word cannot embed. Not the same as unreadable. */
  | "unsupported";

/** A picture the document points at and the file does not carry. */
export interface DocxImageNotice {
  url: string;
  reason: DocxImageReason;
}

export interface DocxExportReport {
  images: DocxImageNotice[];
  /** Mermaid sources that stayed source because they could not be drawn here. */
  diagrams: string[];
}

export interface DocumentDocxOptions {
  /** The document's metadata title, not a heading in the body. */
  title?: string;
  /** The reader's typography, applied as the document's default run. */
  settings?: Partial<Pick<AppSettings, "fontFamily" | "fontSize" | "lineHeight">>;
  /** The file this document is, so a relative image can be found beside it. */
  docPath?: string;
}

export interface DocxExport {
  bytes: Uint8Array;
  report: DocxExportReport;
}

/** A picture, ready for `ImageRun`. Dimensions are pixels at 96 dpi. */
interface Picture {
  bytes: Uint8Array;
  type: EmbedType;
  width: number;
  height: number;
}

type Docx = typeof import("docx");
type Block = import("docx").Paragraph | import("docx").Table;
type Inline =
  | import("docx").TextRun
  | import("docx").ExternalHyperlink
  | import("docx").ImageRun
  | import("docx").FootnoteReferenceRun;

/** The widest a picture is drawn, in pixels: the A4 text column at 96 dpi. */
const MAX_PICTURE_WIDTH = 600;

/** What a picture falls back to when its header cannot be read. */
const DEFAULT_PICTURE = { width: 480, height: 320 };

/* -------------------------------------------------------------------------- */
/* Reading the document's pictures                                            */
/* -------------------------------------------------------------------------- */

/** Big-endian 16-bit read, the PNG and JPEG byte order. */
function be16(bytes: Uint8Array, at: number): number {
  return ((bytes[at] ?? 0) << 8) | (bytes[at + 1] ?? 0);
}

/** Big-endian 32-bit read. */
function be32(bytes: Uint8Array, at: number): number {
  return (
    (((bytes[at] ?? 0) << 24) |
      ((bytes[at + 1] ?? 0) << 16) |
      ((bytes[at + 2] ?? 0) << 8) |
      (bytes[at + 3] ?? 0)) >>>
    0
  );
}

/** Little-endian 16-bit read, the GIF and BMP byte order. */
function le16(bytes: Uint8Array, at: number): number {
  return (bytes[at] ?? 0) | ((bytes[at + 1] ?? 0) << 8);
}

/** Little-endian 32-bit read. */
function le32(bytes: Uint8Array, at: number): number {
  return (
    ((bytes[at] ?? 0) |
      ((bytes[at + 1] ?? 0) << 8) |
      ((bytes[at + 2] ?? 0) << 16) |
      ((bytes[at + 3] ?? 0) << 24)) >>>
    0
  );
}

/**
 * The picture's own size, read from its header.
 *
 * Not from an `<img>` or `createImageBitmap`: this has to work while the
 * document is being written, in whatever environment that is, and the four
 * formats Word takes all say their size in their first few dozen bytes.
 * `null` when the header is not one this reader knows, which is what the
 * default size is for.
 */
function pictureSize(bytes: Uint8Array, type: EmbedType): { width: number; height: number } | null {
  if (type === "png") {
    // Signature (8) + length (4) + "IHDR" (4), then two 32-bit integers.
    if (bytes.length < 24) return null;
    return { width: be32(bytes, 16), height: be32(bytes, 20) };
  }
  if (type === "gif") {
    if (bytes.length < 10) return null;
    return { width: le16(bytes, 6), height: le16(bytes, 8) };
  }
  if (type === "bmp") {
    if (bytes.length < 26) return null;
    // A negative height means the rows are stored bottom-up; the size is the
    // magnitude either way.
    return { width: Math.abs(le32(bytes, 18) | 0), height: Math.abs(le32(bytes, 22) | 0) };
  }
  // JPEG: walk the segments until a frame header (SOF0–SOF15, minus the three
  // that are not frame headers).
  let at = 2;
  while (at + 9 < bytes.length) {
    if (bytes[at] !== 0xff) return null;
    const marker = bytes[at + 1] ?? 0;
    const length = be16(bytes, at + 2);
    const isFrame =
      marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isFrame) {
      return { width: be16(bytes, at + 7), height: be16(bytes, at + 5) };
    }
    at += 2 + length;
  }
  return null;
}

/** A picture's size for the page: its own, capped to the text column. */
function drawableSize(bytes: Uint8Array, type: EmbedType): { width: number; height: number } {
  const own = pictureSize(bytes, type) ?? DEFAULT_PICTURE;
  const width = own.width > 0 ? own.width : DEFAULT_PICTURE.width;
  const height = own.height > 0 ? own.height : DEFAULT_PICTURE.height;
  if (width <= MAX_PICTURE_WIDTH) return { width, height };
  const scale = MAX_PICTURE_WIDTH / width;
  return { width: MAX_PICTURE_WIDTH, height: Math.round(height * scale) };
}

/** Base64 payload of a data URI that holds a picture. */
function pictureFromDataUri(url: string): Picture | null {
  const match = /^data:([^;,]+);base64,(.*)$/i.exec(url);
  if (match === null) return null;
  const type = MIME_TYPES[(match[1] ?? "").toLowerCase()];
  if (type === undefined) return null;
  const binary = atob(match[2] ?? "");
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return { bytes, type, ...drawableSize(bytes, type) };
}

/** `bytes` as base64, in chunks: a data URI cannot be built from a spread. */
function toBase64(bytes: Uint8Array): string {
  const CHUNK = 0x8000;
  let binary = "";
  for (let at = 0; at < bytes.length; at += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(at, at + CHUNK));
  }
  return btoa(binary);
}

/* -------------------------------------------------------------------------- */
/* Drawing the diagram                                                        */
/* -------------------------------------------------------------------------- */

/** The SVG's own size, from its viewBox — what Mermaid always writes. */
function svgSize(svg: string): { width: number; height: number } {
  const box = /viewBox="[\d.+-]+[\s,]+[\d.+-]+[\s,]+([\d.]+)[\s,]+([\d.]+)"/.exec(svg);
  const width = Number(box?.[1] ?? 0);
  const height = Number(box?.[2] ?? 0);
  if (width > 0 && height > 0) return { width: Math.round(width), height: Math.round(height) };
  return DEFAULT_PICTURE;
}

/**
 * A diagram as PNG, through the chain ADR-0005 §2.10 chose.
 *
 * The canvas is asked for first: without a 2D context there is no point loading
 * an image that could never be drawn, and returning early is what keeps this
 * from hanging in an environment without layout (jsdom has no canvas).
 */
function svgToPng(svg: string): Promise<Picture> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext?.("2d") ?? null;
    if (context === null) {
      reject(new Error("no 2d canvas"));
      return;
    }
    const size = svgSize(svg);
    const image = new Image();
    image.onload = () => {
      try {
        canvas.width = size.width;
        canvas.height = size.height;
        context.drawImage(image, 0, 0, size.width, size.height);
        const png = canvas.toDataURL("image/png");
        const bytes = Uint8Array.from(atob(png.slice(png.indexOf(",") + 1)), (c) =>
          c.charCodeAt(0),
        );
        resolve({ bytes, type: "png", ...drawableSize(bytes, "png") });
      } catch (err) {
        reject(err);
      }
    };
    image.onerror = () => reject(new Error("the diagram did not load"));
    image.src = `data:image/svg+xml;base64,${toBase64(new TextEncoder().encode(svg))}`;
  });
}

/* -------------------------------------------------------------------------- */
/* Walking the tree                                                           */
/* -------------------------------------------------------------------------- */

/** Every node in the tree, in document order. */
function walk(node: Nodes, visit: (node: Nodes) => void): void {
  visit(node);
  if ("children" in node) {
    for (const child of node.children) walk(child, visit);
  }
}

interface Prepared {
  pictures: Map<string, Picture>;
  notices: DocxImageNotice[];
  diagrams: Map<string, Picture>;
  failedDiagrams: string[];
  footnoteBodies: Map<string, readonly Nodes[]>;
}

async function prepare(root: Nodes, docPath: string | undefined): Promise<Prepared> {
  const platform = getPlatform();
  const docDir = docPath === undefined ? null : platform.pathParent(docPath);

  const urls: string[] = [];
  const sources: string[] = [];
  const footnoteBodies = new Map<string, readonly Nodes[]>();

  walk(root, (node) => {
    const type: string = node.type;
    if (type === "image") {
      const url = (node as { url: string }).url;
      if (!urls.includes(url)) urls.push(url);
    } else if (type === "code") {
      const code = node as { lang?: string | null; value: string };
      if (code.lang === "mermaid" && !sources.includes(code.value)) sources.push(code.value);
    } else if (type === "footnoteDefinition") {
      const definition = node as { label?: string; children: readonly Nodes[] };
      footnoteBodies.set(definition.label ?? "", definition.children);
    }
  });

  const pictures = new Map<string, Picture>();
  const notices: DocxImageNotice[] = [];

  for (const url of urls) {
    if (isInlineSource(url)) {
      const picture = pictureFromDataUri(url);
      if (picture === null) notices.push({ url, reason: "unsupported" });
      else pictures.set(url, picture);
      continue;
    }
    if (isElsewhereSource(url)) {
      notices.push({ url, reason: "remote" });
      continue;
    }
    if (docDir === null) {
      notices.push({ url, reason: "unresolved" });
      continue;
    }
    const type = EMBED_TYPES[(platform.pathExtension(url) ?? "").toLowerCase()];
    // Before the read: a format Word cannot embed is a file there is no reason
    // to open, and calling a readable webp "unreadable" would be a lie.
    if (type === undefined) {
      notices.push({ url, reason: "unsupported" });
      continue;
    }
    try {
      const bytes = await platform.readBinaryFile(platform.pathJoin(docDir, url));
      pictures.set(url, { bytes, type, ...drawableSize(bytes, type) });
    } catch {
      notices.push({ url, reason: "unreadable" });
    }
  }

  const diagrams = new Map<string, Picture>();
  const failedDiagrams: string[] = [];
  for (const source of sources) {
    const svg = await renderMermaid(source, false);
    if (svg === null) {
      failedDiagrams.push(source);
      continue;
    }
    try {
      diagrams.set(source, await svgToPng(svg));
    } catch {
      failedDiagrams.push(source);
    }
  }

  return { pictures, notices, diagrams, failedDiagrams, footnoteBodies };
}

/* -------------------------------------------------------------------------- */
/* Building the document                                                      */
/* -------------------------------------------------------------------------- */

/** A Word highlight colour, as docx names them. */
type Highlight = NonNullable<import("docx").IRunOptions["highlight"]>;

interface Format {
  bold?: boolean;
  italics?: boolean;
  strike?: boolean;
  subScript?: boolean;
  superScript?: boolean;
  highlight?: Highlight;
}

/** A list node, with the two fields the numbering reads. */
type ListNode = Nodes & {
  children: readonly Nodes[];
  ordered?: boolean | null;
  start?: number | null;
};

interface Build {
  d: Docx;
  prepared: Prepared;
  /** Footnote label → the id its reference takes. */
  footnoteIds: Map<string, number>;
  /** Headings, for a `[TOC]` that has to become something. */
  headings: { depth: number; text: string }[];
  /** Each independent ordered list gets its own numbering reference and start. */
  numbering: Map<string, number>;
  settings: DocumentDocxOptions["settings"];
}

/** The paragraph depth a blockquote adds, in twips. */
const QUOTE_INDENT = 720;

function childrenOf(node: Nodes): readonly Nodes[] {
  return "children" in node ? node.children : [];
}

function runOf(
  b: Build,
  text: string,
  format: Format = {},
  extra: import("docx").IRunOptions = {},
): import("docx").TextRun {
  return new b.d.TextRun({ text, ...format, ...extra });
}

/** The text runs for an inline subtree, with `format` applied. */
function inlinesOf(b: Build, nodes: readonly Nodes[], format: Format = {}): Inline[] {
  const out: Inline[] = [];
  for (const node of nodes) out.push(...inlineOf(b, node, format));
  return out;
}

function inlineOf(b: Build, node: Nodes, format: Format): Inline[] {
  const type: string = node.type;

  const mark = INLINE_MARKS.find((syntax) => syntax.type === type);
  if (mark !== undefined) {
    // The three delimiter marks are Word's three character effects.
    const marked: Format =
      mark.type === "mark"
        ? { ...format, highlight: "yellow" }
        : mark.type === "sub"
          ? { ...format, subScript: true }
          : { ...format, superScript: true };
    return inlinesOf(b, childrenOf(node), marked);
  }

  switch (node.type) {
    case "text":
      return [runOf(b, node.value, format)];

    case "emphasis":
      return inlinesOf(b, node.children, { ...format, italics: true });

    case "strong":
      return inlinesOf(b, node.children, { ...format, bold: true });

    case "delete":
      return inlinesOf(b, node.children, { ...format, strike: true });

    case "inlineCode":
      return [runOf(b, node.value, format, { font: "Consolas" })];

    case "link":
      return [
        new b.d.ExternalHyperlink({
          link: node.url,
          children: inlinesOf(b, node.children, format) as import("docx").ParagraphChild[],
        }),
      ];

    case "image": {
      const picture = b.prepared.pictures.get(node.url);
      if (picture === undefined) {
        // The alt text is what a reader gets instead of a hole; the report
        // already says why the picture is not here.
        return node.alt ? [runOf(b, `[${node.alt}]`, format)] : [];
      }
      return [
        new b.d.ImageRun({
          type: picture.type,
          data: picture.bytes,
          transformation: { width: picture.width, height: picture.height },
          altText: { name: node.alt ?? "", description: node.alt ?? "", title: node.title ?? "" },
        }),
      ];
    }

    case "break":
      return [new b.d.TextRun({ break: 1 })];

    case "inlineMath":
      // ADR-0005 §2.10: the source, in a monospaced run.
      return [runOf(b, node.value, format, { font: "Consolas" })];

    case "footnoteReference": {
      const id = b.footnoteIds.get(node.label ?? "");
      return id === undefined
        ? [runOf(b, node.label ?? "", format)]
        : [new b.d.FootnoteReferenceRun(id)];
    }

    case "html":
      // Markup is not content this writer carries (ADR-0005 §2.6's rule, and
      // the same reason for it: a document should not write into the file
      // somebody else opens).
      return [];

    default:
      return inlinesOf(b, childrenOf(node), format);
  }
}

function paragraphOf(
  b: Build,
  children: Inline[],
  extra: import("docx").IParagraphOptions = {},
): import("docx").Paragraph {
  return new b.d.Paragraph({ children, ...extra });
}

/** A block of monospaced, shaded lines: a fence, front matter, block math. */
function monospaceOf(b: Build, value: string): import("docx").Paragraph {
  const children: Inline[] = [];
  for (const [index, line] of value.split("\n").entries()) {
    if (index > 0) children.push(new b.d.TextRun({ break: 1 }));
    children.push(runOf(b, line, {}, { font: "Consolas" }));
  }
  return paragraphOf(b, children, {
    shading: { fill: "F6F8FA" },
    spacing: { before: 120, after: 120 },
  });
}

type HeadingStyle = (typeof import("docx").HeadingLevel)[keyof typeof import("docx").HeadingLevel];

function headingLevelOf(b: Build, depth: number): HeadingStyle {
  const key = `HEADING_${Math.min(Math.max(depth, 1), 6)}` as keyof typeof b.d.HeadingLevel;
  return b.d.HeadingLevel[key];
}

/**
 * Reserve a fresh numbering reference for an ordered list.
 *
 * Sharing a reference between two list blocks makes Word continue the second
 * list from where the first stopped — so each block gets its own reference,
 * while a nested list inherits its parent's.
 */
function addOrderedList(b: Build, start: number | null | undefined): string {
  const reference = `ordered-${b.numbering.size + 1}`;
  b.numbering.set(reference, typeof start === "number" && start > 1 ? start : 1);
  return reference;
}

function listBlocks(
  b: Build,
  node: ListNode,
  level: number,
  quote: number,
  orderedRef?: string,
): Block[] {
  const { d } = b;
  const reference =
    node.ordered === true ? (orderedRef ?? addOrderedList(b, node.start)) : "bullet";
  const out: Block[] = [];
  const indent = quote * QUOTE_INDENT;

  for (const item of node.children as readonly Nodes[]) {
    const entry = item as Nodes & { checked?: boolean | null; children: readonly Nodes[] };
    const [first, ...rest] = entry.children;
    const boxes: Inline[] =
      entry.checked === null || entry.checked === undefined
        ? []
        : [runOf(b, entry.checked ? "☑ " : "☐ ")];

    const numbered = (children: Inline[]): import("docx").Paragraph =>
      paragraphOf(b, children, {
        numbering: { reference, level: Math.min(level, 8) },
        ...(indent > 0 ? { indent: { left: indent } } : {}),
      });

    if (first?.type === "paragraph") {
      out.push(numbered([...boxes, ...inlinesOf(b, first.children)]));
    } else {
      // An item that starts with a block (a nested list, an image-only fence):
      // the number still has to exist, so it gets an empty paragraph.
      out.push(numbered(boxes));
    }

    for (const child of first?.type === "paragraph" ? rest : entry.children) {
      if (child.type === "list")
        out.push(
          ...listBlocks(b, child, level + 1, quote, node.ordered === true ? reference : undefined),
        );
      else out.push(...blockOf(b, child, quote));
    }
  }
  return out;
}

function tableOf(
  b: Build,
  node: Nodes & { align?: readonly (string | null)[] | null; children: readonly Nodes[] },
): import("docx").Table {
  const { d } = b;
  const alignmentOf = (column: number) => {
    const value = node.align?.[column] ?? null;
    if (value === "center") return d.AlignmentType.CENTER;
    if (value === "right") return d.AlignmentType.RIGHT;
    return undefined;
  };
  // mdast table cells hold inline content, so a cell is one paragraph. The
  // first row is Markdown's header row, which is why it is shaded and marked
  // `tableHeader` — the setting that lets Word repeat it on a new page.
  const rows = node.children.map((row, rowIndex) => {
    const cells = (childrenOf(row) as readonly Nodes[]).map((cell, column) => {
      const alignment = alignmentOf(column);
      return new d.TableCell({
        children: [
          paragraphOf(b, inlinesOf(b, childrenOf(cell), rowIndex === 0 ? { bold: true } : {}), {
            ...(alignment === undefined ? {} : { alignment }),
          }),
        ],
        ...(rowIndex === 0 ? { shading: { fill: "F6F8FA" } } : {}),
      });
    });
    return new d.TableRow({ children: cells, ...(rowIndex === 0 ? { tableHeader: true } : {}) });
  });
  return new d.Table({ rows });
}

function blockOf(b: Build, node: Nodes, quote: number): Block[] {
  const { d } = b;
  const type: string = node.type;
  const indent = quote > 0 ? { indent: { left: quote * QUOTE_INDENT } } : {};

  const mark = INLINE_MARKS.find((syntax) => syntax.type === type);
  if (mark !== undefined) {
    // A mark is inline; at block level it can only be the whole paragraph.
    return [paragraphOf(b, inlinesOf(b, [node]), indent)];
  }

  if (type === "toc") {
    // `[TOC]` has no mdast node type either (ADR-0002), so it is answered here
    // rather than in the switch. Without anchors a Word TOC would be a field
    // Word has to update, so this is the headings themselves, indented.
    return b.headings.map((heading) =>
      paragraphOf(b, [runOf(b, heading.text)], {
        indent: { left: QUOTE_INDENT * (heading.depth - 1) },
      }),
    );
  }

  switch (node.type) {
    case "paragraph":
      return [paragraphOf(b, inlinesOf(b, node.children), indent)];

    case "heading":
      return [
        paragraphOf(b, inlinesOf(b, node.children), {
          heading: headingLevelOf(b, node.depth),
          ...indent,
        }),
      ];

    case "list":
      return listBlocks(b, node, 0, quote);

    case "blockquote": {
      // The quote's own blocks carry the indent; a border on every one of them
      // would draw a line between paragraphs, so the indent is the mark.
      const inner: Block[] = [];
      for (const child of node.children) inner.push(...blockOf(b, child, quote + 1));
      return inner;
    }

    case "thematicBreak":
      return [
        paragraphOf(b, [], {
          border: {
            bottom: { style: d.BorderStyle.SINGLE, size: 6, color: "CCCCCC", space: 1 },
          },
        }),
      ];

    case "table":
      return [tableOf(b, node)];

    case "code": {
      const code = node as { lang?: string | null; value: string };
      if (code.lang === "mermaid") {
        const picture = b.prepared.diagrams.get(code.value);
        if (picture !== undefined) {
          // The drawn diagram is a paragraph of its own, at the column's width.
          return [
            paragraphOf(b, [
              new d.ImageRun({
                type: picture.type,
                data: picture.bytes,
                transformation: { width: picture.width, height: picture.height },
              }),
            ]),
          ];
        }
      }
      return [monospaceOf(b, code.value)];
    }

    case "math":
      return [monospaceOf(b, node.value)];

    case "yaml":
      // The lines as they were typed: this pipeline never parses YAML
      // (document/frontmatter.ts), and a Word table built by guessing at it
      // would be the second reading the editor avoided.
      return [monospaceOf(b, node.value)];

    case "footnoteDefinition":
      // Rendered where Word shows them, from `prepared.footnoteBodies`.
      return [];

    case "html":
    case "definition":
      return [];

    default:
      return childrenOf(node).flatMap((child) => blockOf(b, child, quote));
  }
}

/**
 * A CSS font-family stack is not a Word font name.
 *
 * `w:rFonts` takes one concrete font name of at most 31 characters, so the
 * default stack (`"Segoe UI", "Microsoft YaHei", system-ui, sans-serif`) made
 * Word report "unreadable content" and open the file only through its repair
 * flow. Take the first concrete family, with quotes removed; skip the CSS
 * generic keywords, which are not font names Word can look up.
 */
function wordFontOf(fontFamily: string): string | undefined {
  for (const part of fontFamily.split(",")) {
    const name = part
      .trim()
      .replace(/^["']|["']$/g, "")
      .trim();
    if (name === "" || name.length > 31 || /[()]/.test(name)) continue;
    if (
      /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|emoji|math|fangsong|ui-.+)$/i.test(
        name,
      )
    )
      continue;
    return name;
  }
  return undefined;
}

/** The document's default typography, from the reader's settings. */
function stylesOf(
  d: Docx,
  settings: DocumentDocxOptions["settings"],
): import("docx").IStylesOptions | undefined {
  if (settings === undefined) return undefined;
  const px = settings.fontSize;
  const line = settings.lineHeight;
  const font = settings.fontFamily === undefined ? undefined : wordFontOf(settings.fontFamily);
  return {
    default: {
      document: {
        run: {
          ...(font === undefined ? {} : { font }),
          // Word counts type in half-points and line spacing in twentieths of
          // a point; 96 CSS pixels to the inch makes both conversions exact.
          ...(typeof px === "number" ? { size: Math.round(px * 1.5) } : {}),
        },
        paragraph: {
          ...(typeof px === "number" && typeof line === "number"
            ? { spacing: { line: Math.round(px * line * 15) } }
            : {}),
        },
      },
    },
  };
}

/** One numbering definition per ordered-list reference, plus the bullet. */
function numberingOf(d: Docx, starts: Map<string, number>): import("docx").INumberingOptions {
  const levels = (format: "bullet" | "decimal", start = 1) =>
    Array.from({ length: 6 }, (_, level) => ({
      level,
      format: format === "bullet" ? d.LevelFormat.BULLET : d.LevelFormat.DECIMAL,
      text: format === "bullet" ? "•" : `%${level + 1}.`,
      alignment: d.AlignmentType.LEFT,
      ...(format === "decimal" && level === 0 ? { start } : {}),
    }));

  const config: import("docx").NumberingDefinition[] = [
    { reference: "bullet", levels: levels("bullet") },
  ];
  for (const [reference, start] of starts) {
    config.push({ reference, levels: levels("decimal", start) });
  }
  return { config };
}

/**
 * The document and the pictures it points at, as one `.docx`.
 */
export async function renderDocumentDocx(
  markdown: string,
  options: DocumentDocxOptions = {},
): Promise<DocxExport> {
  const d = await import("docx");
  const root = parseTransformed(markdown);
  const prepared = await prepare(root, options.docPath);

  const headings: { depth: number; text: string }[] = [];
  walk(root, (node) => {
    if (node.type === "heading") headings.push({ depth: node.depth, text: nodeText(node) });
  });

  // Footnote ids follow the definitions' order: a reference that has no
  // definition is not a footnote this file can have.
  const footnoteIds = new Map<string, number>();
  let nextFootnote = 1;
  for (const label of prepared.footnoteBodies.keys()) footnoteIds.set(label, nextFootnote++);

  const build: Build = {
    d,
    prepared,
    footnoteIds,
    headings,
    numbering: new Map(),
    settings: options.settings,
  };

  const body: Block[] = [];
  for (const node of root.children) body.push(...blockOf(build, node, 0));

  // A Word body may not end on a table: the format wants a paragraph after one,
  // and Word repairs the file otherwise.
  if (body.length === 0 || body[body.length - 1] instanceof d.Table) {
    body.push(paragraphOf(build, []));
  }

  const footnotes: Record<string, { children: import("docx").Paragraph[] }> = {};
  for (const [label, id] of footnoteIds) {
    const children = prepared.footnoteBodies.get(label) ?? [];
    const paragraphs: import("docx").Paragraph[] = [];
    for (const child of children)
      paragraphs.push(...(blockOf(build, child, 0) as import("docx").Paragraph[]));
    if (paragraphs.length === 0) paragraphs.push(paragraphOf(build, []));
    footnotes[String(id)] = { children: paragraphs };
  }

  const styles = stylesOf(d, options.settings);
  const document = new d.Document({
    ...(options.title ? { title: options.title } : {}),
    numbering: numberingOf(d, build.numbering),
    ...(Object.keys(footnotes).length > 0 ? { footnotes } : {}),
    ...(styles === undefined ? {} : { styles }),
    sections: [{ children: body }],
  });

  const blob = await d.Packer.toBlob(document);
  return {
    bytes: new Uint8Array(await blob.arrayBuffer()),
    report: { images: prepared.notices, diagrams: prepared.failedDiagrams },
  };
}
