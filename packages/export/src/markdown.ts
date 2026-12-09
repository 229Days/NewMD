/**
 * Markdown in, a zip of the document and its pictures out (ADR-0005 §2.11).
 *
 * This backend writes no markup: the document is passed through byte for byte,
 * because what comes out of the editor should reach the recipient exactly as it
 * lives on disk. What the archive adds is the one thing a `.md` cannot carry by
 * itself — the pictures it points at, stored at the same relative paths, so the
 * extracted document still finds them.
 *
 * That is also why the archive's layout is the deliverable. A picture the
 * document names as `./assets/map.png` becomes `assets/map.png` inside the zip;
 * the document is not rewritten to say anything else, and nothing is renamed.
 *
 * **What it will not do.** Fetch a URL (same reason as the HTML backend: a
 * third party's log, and a page that depends on that server still being up).
 * Carry a file from above the document's folder: the archive would have to
 * spell it `../shared/logo.png`, which escapes the folder it is extracted into
 * and which unzip tools refuse or honour at their peril. A document that keeps
 * its pictures elsewhere keeps that limitation, and the report says so.
 *
 * Bytes come through the platform adapter, never the filesystem directly, and
 * the path arithmetic is core's — this package's only door to the host is the
 * adapter (ADR-0005 §2.4).
 */
import { getPlatform, pathRelative } from "@newmd/core";
import { parseTransformed, type Nodes } from "@newmd/core/document";
import { zipSync } from "fflate";
import { isElsewhereSource, isInlineSource } from "./images";

/**
 * Why a picture is not in the archive.
 *
 * Three of the four are the HTML backend's reasons, because they are the same
 * facts; `outside` is this backend's own, and it is the only one that is not a
 * failure the recipient would notice — the Markdown still points at the file.
 */
export type MarkdownImageReason =
  /** A URL, deliberately not fetched. */
  | "remote"
  /** A relative path with no folder to be relative to: the document is unsaved. */
  | "unresolved"
  /** Resolved to a path, and reading it failed. */
  | "unreadable"
  /** Resolved, readable, and above the document's folder — nowhere a zip can keep it. */
  | "outside";

/** A picture the document points at and the archive does not carry. */
export interface MarkdownImageNotice {
  url: string;
  reason: MarkdownImageReason;
}

export interface MarkdownExportReport {
  images: MarkdownImageNotice[];
}

export interface DocumentMarkdownOptions {
  /**
   * The name the document gets inside the archive, extension included.
   *
   * Passed in rather than derived: the archive is named after the document, and
   * this module never sees the name it has on disk.
   */
  fileName: string;
  /** The file this document is, so a relative image can be found beside it. */
  docPath?: string;
}

export interface MarkdownExport {
  /** The archive itself, ready for `writeBinaryFile`. */
  bytes: Uint8Array;
  report: MarkdownExportReport;
}

/** Every image source in the tree, in document order, duplicates included. */
function imageUrls(node: Nodes, out: string[]): void {
  if (node.type === "image") out.push(node.url);
  if ("children" in node) {
    for (const child of node.children) imageUrls(child, out);
  }
}

/**
 * Put `url` at the archive path the document names it by.
 *
 * `null` means the path is this document's to lose — above its folder, or on
 * another root, where `pathRelative` answers with an absolute path. Both are
 * `outside`: the document would have to be rewritten to put them anywhere the
 * archive can hold, and rewriting it is exactly what this backend does not do.
 */
function archivePathOf(url: string, docDir: string): string | null {
  const platform = getPlatform();
  const relative = pathRelative(docDir, platform.pathJoin(docDir, url));
  // `pathRelative` spells a path at or below the folder with a leading `./`.
  return relative.startsWith("./") ? relative.slice(2) : null;
}

/**
 * The document and the pictures it points at, as one archive.
 *
 * Every picture is read in document order and carried once, however many times
 * the document names it — the same file reached by two URLs is still one file.
 * A picture that cannot be carried is reported rather than silently dropped;
 * the Markdown itself is never edited to hide the gap.
 */
export async function renderDocumentMarkdown(
  markdown: string,
  options: DocumentMarkdownOptions,
): Promise<MarkdownExport> {
  const platform = getPlatform();
  const docDir = options.docPath === undefined ? null : platform.pathParent(options.docPath);

  const found: string[] = [];
  imageUrls(parseTransformed(markdown), found);
  // One entry per file, not per mention: the same picture named twice is still
  // one picture, and the second read would only rewrite the same bytes.
  const urls = new Set(found);

  const files: Record<string, Uint8Array> = {
    [options.fileName]: new TextEncoder().encode(markdown),
  };
  const images: MarkdownImageNotice[] = [];
  const carry = async (url: string, path: string, dir: string): Promise<void> => {
    try {
      files[path] = await platform.readBinaryFile(platform.pathJoin(dir, url));
    } catch {
      images.push({ url, reason: "unreadable" });
    }
  };

  for (const url of urls) {
    // Already the picture. Nothing to carry and nothing to say.
    if (isInlineSource(url)) continue;
    if (isElsewhereSource(url)) {
      images.push({ url, reason: "remote" });
      continue;
    }
    if (docDir === null) {
      images.push({ url, reason: "unresolved" });
      continue;
    }

    const path = archivePathOf(url, docDir);
    if (path === null) {
      images.push({ url, reason: "outside" });
      continue;
    }
    // Two spellings of one file (`./a.png` and `a.png`) land on one entry; the
    // second read would only overwrite the first with the same bytes.
    if (files[path] === undefined) await carry(url, path, docDir);
  }

  return { bytes: zipSync(files), report: { images } };
}
