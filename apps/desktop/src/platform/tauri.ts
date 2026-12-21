/**
 * Tauri implementation of `PlatformAdapter`.
 *
 * This is the only file in the codebase that talks to `@tauri-apps/api`.
 * Everything else reaches the host through `@newmd/core`'s adapter interface.
 */
import {
  pathExtension,
  pathFileName,
  pathJoin,
  pathParent,
  PlatformError,
  t,
  type FileEntry,
  type FileFilter,
  type JsonValue,
  type PlatformAdapter,
  type TextFile,
  type UpdateInfo,
  type WriteResult,
} from "@newmd/core";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Store } from "@tauri-apps/plugin-store";
import { check, type Update } from "@tauri-apps/plugin-updater";

function extensionsOf(filters?: FileFilter[]): string[] {
  if (!filters?.length) return ["md", "markdown"];
  return filters.flatMap((f) => f.extensions).filter((e) => e !== "*");
}

/**
 * What the dialog calls the filter it is showing.
 *
 * `FileFilter.name` is copy — the app asks for it with `t(...)` because the
 * reader reads it — so it has to reach the dialog. It used to be thrown away
 * here and the Rust side named every filter "Markdown", which showed up the
 * first time a caller passed something else: inserting an image offered to open
 * a "Markdown" file, and exporting offered to save one.
 *
 * A caller that names no filter still gets a word rather than an empty label,
 * and gets it through `t` for the same reason: the dialog is the reader's, so
 * the word has to follow their language like every other one in the app.
 */
function filterNameOf(filters?: FileFilter[]): string {
  const named = filters?.[0];
  if (named === undefined) return t("common.markdown");
  return named.name;
}

export function isTauri(): boolean {
  return (
    typeof (globalThis as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__ !== "undefined"
  );
}

/**
 * One JSON document in the app data directory, holding every app-scoped value
 * under its own key (ADR-0001 §2.11). `autoSave` is off so writes are durable
 * the moment `save()` returns, not on a debounce that can be lost on quit.
 */
const STORE_FILE = "newmd.json";
let storePromise: Promise<Store> | null = null;

function store(): Promise<Store> {
  storePromise ??= Store.load(STORE_FILE, { autoSave: false });
  return storePromise;
}

const UPDATE_CHECK_TIMEOUT_MS = 15_000;

/**
 * The last answer from checkForUpdates(). The updater's Update is a Rust
 * resource handle rather than plain data, so it stays in this host-only module
 * while the UI receives just metadata to display.
 */
let pendingUpdate: Update | null = null;

export function createTauriAdapter(): PlatformAdapter {
  return {
    kind: "tauri",

    pickFolder: () => invoke<string | null>("pick_folder"),

    pickFile: (filters) =>
      invoke<string | null>("pick_file", {
        filterName: filterNameOf(filters),
        extensions: extensionsOf(filters),
      }),

    pickSavePath: (defaultName, filters) =>
      invoke<string | null>("pick_save_path", {
        defaultName,
        filterName: filterNameOf(filters),
        extensions: extensionsOf(filters),
      }),

    listDir: (path) => invoke<FileEntry[]>("list_dir", { path }),

    readTextFile: (path) => invoke<TextFile>("read_text_file", { path }),

    // Bytes, not text: an image picked by path must reach the document unaltered.
    readBinaryFile: async (path) => {
      const { bytes } = await invoke<{ bytes: number[] }>("read_binary_file", { path });
      return Uint8Array.from(bytes);
    },

    writeTextFile: (path, content) => invoke<WriteResult>("write_text_file", { path, content }),

    // Bytes, not text: a pasted image must reach disk unaltered (ADR-0001 §2.8).
    writeBinaryFile: (path, bytes) => invoke<WriteResult>("write_binary_file", { path, bytes }),

    createDir: (path) => invoke<void>("create_dir", { path }),

    renamePath: (from, to) => invoke<void>("rename_path", { from, to }),

    removePath: (path) => invoke<void>("remove_path", { path }),

    pathExists: (path) => invoke<boolean>("path_exists", { path }),

    pathJoin,
    pathParent,
    pathFileName,
    pathExtension,

    setWindowTitle: (title) => getCurrentWindow().setTitle(title),

    takeLaunchFiles: () => invoke<string[]>("startup_files"),

    onOpenFiles: (listener) => listen<string[]>("open-files", (event) => listener(event.payload)),

    printHtml: (html) => invoke<void>("print_html", { html }),

    checkForUpdates: async (): Promise<UpdateInfo | null> => {
      const previous = pendingUpdate;
      pendingUpdate = null;
      await previous?.close().catch(() => undefined);

      const found = await check({ timeout: UPDATE_CHECK_TIMEOUT_MS });
      if (found === null) return null;
      pendingUpdate = found;
      return {
        version: found.version,
        currentVersion: found.currentVersion,
        date: found.date,
        notes: found.body,
      };
    },

    installUpdate: async (onProgress) => {
      const update = pendingUpdate;
      if (update === null) {
        throw new PlatformError("No update is pending; check for updates first.");
      }
      let downloadedBytes = 0;
      let totalBytes: number | null = null;
      await update.downloadAndInstall(
        (event) => {
          if (event.event === "Started") {
            totalBytes = event.data.contentLength ?? null;
            onProgress({ stage: "downloading", downloadedBytes, totalBytes });
          } else if (event.event === "Progress") {
            downloadedBytes += event.data.chunkLength;
            onProgress({ stage: "downloading", downloadedBytes, totalBytes });
          } else {
            onProgress({ stage: "installing" });
          }
        },
        { restartAfterInstall: true },
      );
      // Windows exits inside the install call and relaunches through NSIS.
      // On return (another platform in the future), installation has begun.
      pendingUpdate = null;
      onProgress({ stage: "installing" });
    },

    readAppData: async (key) => {
      const value = await store().then((s) => s.get(key));
      return value === undefined || value === null ? null : (value as JsonValue);
    },

    writeAppData: async (key, value) => {
      const s = await store();
      await s.set(key, value);
      await s.save();
    },

    deleteAppData: async (key) => {
      const s = await store();
      await s.delete(key);
      await s.save();
    },
  };
}
