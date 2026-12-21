# 一页如歌 · Pagelira

**一页如歌** (Latin name **Pagelira**, formerly NewMD) is a Typora-like Markdown editor for the desktop: a real WYSIWYG surface when you want to write, a real Markdown source view when you need one, and the same document in both — switched without losing a byte.

Built with **Tauri 2** + **React 19** + **TypeScript**. The editor core is plain web code with no Tauri dependency, so it also runs in a browser.

**Status:** all six milestone implementations delivered · pre-release acceptance in progress · [design record →](docs/adr/0001-typora-like-markdown-editor.md)

**[Download 0.1.0](https://github.com/229Days/NewMD/releases/tag/v0.1.0)** — Windows x64 installers on GitHub Releases.

![一页如歌 showing a Markdown document in the light theme](docs/screenshots/editor.png)

_一页如歌 with `feature-tour.md` open on a clean Windows 11 machine._

---

## What works today

**Editing**

- WYSIWYG ↔ source mode, both ways, on the same document (round trip verified on a 1000-line file)
- Headings, paragraphs, ordered / unordered / task lists, blockquotes, horizontal rules, inline code, fenced code blocks, tables, images
- Undo and redo
- Find and replace

**Files and workspace**

- Open a folder as a workspace and browse it in a file tree
- Multiple tabs with dirty-state indicators
- Autosave (800 ms debounce, plus on blur) and recovery of unsaved work after a crash
- Session restore: open tabs, the active tab, and unsaved content come back after a restart
- Optional Markdown file association in the Windows installer (on by default for a new install;
  an existing Windows default stays the user's choice), with a dedicated page-and-M↓ document icon
- Built-in update check in Settings, with signed downloads from GitHub Releases and automatic restart

**Appearance and control**

- Light / dark / system theme, applied the moment you pick it
- Font family, font size, line height, editor max width
- Your own CSS, injected live as you type it
- File tree and outline sidebars — clicking an outline heading jumps the caret to it
- Rebindable keyboard shortcuts (defaults follow Typora and VS Code)
- Chinese and English UI, all copy externalised through i18next

**Rich Markdown and writing**

- KaTeX math and display equations, Mermaid diagrams, footnotes, `==highlight==`, super/subscript and
  editable YAML front matter
- Syntax-highlighted fenced code (Shiki), `[TOC]` blocks, and image insert / paste / drop into `./assets/`
- Source-mode multi-cursor, renaming that rewrites its references, focus mode, typewriter mode and a
  spell-check switch
- Export to HTML, PDF (through the Windows print dialog), DOCX, or Markdown with a ZIP of its images

---

## Getting started

### Requirements

- Node.js 20 or newer (developed on 24)
- [pnpm](https://pnpm.io) 10
- Desktop app only: Rust 1.90 or newer, and WebView2 (preinstalled on Windows 11)

### Browser mode — the quickest way to look at it

```bash
pnpm install
pnpm dev:web
```

Serves at <http://localhost:5173>. File access degrades to the browser's File System Access API, so desktop-only features are limited here.

### Desktop app

```bash
pnpm install
pnpm dev
```

The first run compiles the Rust side and takes a few minutes.

### Scripts

| command          | what it does                         |
| ---------------- | ------------------------------------ |
| `pnpm dev`       | desktop app with hot reload (Tauri)  |
| `pnpm dev:web`   | browser-only dev server              |
| `pnpm build`     | typecheck, then production web build |
| `pnpm test`      | every package's test suite           |
| `pnpm typecheck` | `tsc --noEmit` across the workspace  |
| `pnpm format`    | Prettier write                       |
| `pnpm notices`   | regenerate `THIRD_PARTY_NOTICES.md`  |

---

## Layout

```
apps/desktop/            Tauri shell + Vite entry point
  src-tauri/             Rust side: filesystem commands, window, settings store
packages/core/           the editor: engines, stores, i18n, platform adapters
  src/editor/            Milkdown + CodeMirror — the only place they are imported
packages/ui/             React components: shell, sidebars, settings, dialogs
docs/adr/                architecture decision records
```

`@newmd/core` never imports from `@newmd/ui`, and nothing outside `packages/core/src/editor` may call Milkdown or CodeMirror. That boundary is what keeps the two engines replaceable and lets everything else be tested without a browser.

---

## Quality gates

Four rules are enforced by tests rather than by convention:

1. **Golden round trip — merge gate.** `md → ProseMirror document → md` must come back byte-identical across the corpus in [`packages/core/tests/golden/`](packages/core/tests/golden/): headings, lists, tables, blockquotes, fenced code, images, and the awkward edges around trailing blank lines. Both editing engines are checked against the same corpus, so one cannot drift away from the other.
2. **Engine calls stay in the adapter layer.** All Milkdown and CodeMirror usage lives under `packages/core/src/editor/`.
3. **i18n coverage.** Identical key sets in both locales, every `t("…")` call resolves to a real key, no hardcoded copy in components, no raw text nodes in JSX.
4. **LF everywhere.** [`.gitattributes`](.gitattributes) pins line endings — the golden files are compared byte for byte, and `core.autocrlf=true` would otherwise rewrite them on clone and fail the gate on someone else's machine.

Not in place yet: Playwright end-to-end tests (a deferred quality investment, not an ADR gate) and a
completed Chinese-IME manual pass, which is still on the release checklist in [RELEASE](docs/RELEASE.md).

---

## Documentation

- [ADR-0001 — overall architecture](docs/adr/0001-typora-like-markdown-editor.md) (Chinese): why Tauri over Electron, why Milkdown, what is in and out of v1.0, and the milestone boundaries.
- [HANDOFF](docs/HANDOFF.md) (Chinese): where the project stands and what to pick up next.
- [RELEASE](docs/RELEASE.md) (Chinese): the checklist between here and a build that can be handed to someone else — remaining manual checks, release compliance, and the decisions only the maintainer can make.
- [UPDATER](docs/UPDATER.md) (Chinese): how the signed GitHub Releases update flow is built, key handling, and the release checklist.
- [MANUAL-TEST](docs/MANUAL-TEST.md) (Chinese): the hands-on test script for the 0.1.0 installers — what to click, what to expect, and how to log a failure.

---

## License

一页如歌 / Pagelira is **source-available** under the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE):
MIT-style permissions for everyone except Anthropic, PBC, its affiliates, and the excluded parties
described in the license. It allows commercial use, modification, and redistribution for everyone
else. MITNC-1.0 is not an OSI-approved open-source license; its SPDX reference is
`LicenseRef-MITNC-1.0`.

Both Windows installers place this text in the install directory as `LICENSE.txt`.
Third-party dependencies remain under their respective licenses. Their copyright and license
notices are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), shipped with the installers as
`THIRD_PARTY_NOTICES.txt`.

---

## Known gaps

- No end-to-end test infrastructure yet.
- Installers (NSIS and MSI) are produced by `pnpm tauri build`, but they are not Authenticode
  code-signed (SmartScreen may warn); updater artifacts carry a separate Minisign signature.
- Bundle size: the main chunk is over 500 kB.
