#!/usr/bin/env node
// Regenerate THIRD_PARTY_NOTICES.md from the installed production dependency
// trees. Run it after `pnpm install` and after the Cargo lockfile changes.
//
// NPM: `pnpm licenses list --prod --json` supplies every installed production
// package version and its package directory. Rust: `cargo metadata` supplies
// the resolved dependency graph for the Windows x64 target; only normal
// dependencies of the app crate are shipped, so build-only crates are omitted.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TAURI_DIR = path.join(ROOT, "apps", "desktop", "src-tauri");
const OUT = path.join(ROOT, "THIRD_PARTY_NOTICES.md");
const GENERATED_DATE = "2026-12-21";

// Also pick up TypeScript's ThirdPartyNoticeText.txt (its bundled notices).
const LICENSE_FILE_RE = /^(?:licen[cs]e|copying|notice|unlicense)|^thirdparty.*notice/i;
const OVERRIDES_DIR = path.join(ROOT, "scripts", "third-party-overrides");

// A few tarballs omit a license file. These texts come from the upstream
// repositories (or, for selectors, the identical MPL-2.0 text shipped by
// cssparser) and are checked in under scripts/third-party-overrides.
const OVERRIDES = {
  "npm:format@0.2.2": ["npm-format-0.2.2-LICENSE.md"],
  "npm:remark-math@6.0.0": ["npm-remark-math-6.0.0-LICENSE"],
  "cargo:alloc-stdlib@0.3.0": ["cargo-alloc-stdlib-BSD-3-Clause-LICENSE.txt"],
  "cargo:defmt-parser@1.0.0": ["cargo-defmt-LICENSE-MIT.txt", "cargo-defmt-LICENSE-APACHE.txt"],
  "cargo:selectors@0.38.0": ["cargo-selectors-MPL-2.0-LICENSE.txt"],
  "cargo:webview2-com@0.39.1": ["cargo-webview2-rs-LICENSE.txt"],
  "cargo:webview2-com-macros@0.8.1": ["cargo-webview2-rs-LICENSE.txt"],
  "cargo:webview2-com-sys@0.39.1": ["cargo-webview2-rs-LICENSE.txt"],
};

function run(command, args, cwd = ROOT) {
  if (process.platform === "win32" && command === "pnpm") {
    // pnpm is a .cmd shim on Windows; run the assembled command through cmd.
    const line = ["pnpm", ...args].join(" ");
    return execFileSync(process.env.ComSpec ?? "cmd.exe", ["/d", "/s", "/c", line], {
      cwd,
      encoding: "utf8",
      windowsHide: true,
      maxBuffer: 64 * 1024 * 1024,
    });
  }
  return execFileSync(command, args, {
    cwd,
    encoding: "utf8",
    windowsHide: true,
    maxBuffer: 64 * 1024 * 1024,
  });
}

function cleanText(text) {
  return `${text.replaceAll("\r\n", "\n").replaceAll("\r", "\n").trimEnd()}\n`;
}

function sha(text) {
  return createHash("sha256").update(text).digest("hex");
}

function mdCell(value) {
  return String(value ?? "")
    .replaceAll("|", "\\|")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeLinkLabel(value) {
  return value.replaceAll("]", "\\]");
}

function readPackageLicenseFiles(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && LICENSE_FILE_RE.test(entry.name))
    .map((entry) => path.join(dir, entry.name))
    .sort();
}

const textByHash = new Map();
const packages = [];
const packageNotes = [];

function addPackage(id, name, version, license, source, licenseFiles) {
  const packageRecord = { id, name, version, license, source, texts: [] };
  for (const file of licenseFiles) {
    const text = cleanText(readFileSync(file, "utf8"));
    const hash = sha(text);
    if (!textByHash.has(hash)) {
      textByHash.set(hash, {
        id: `T${String(textByHash.size + 1).padStart(3, "0")}`,
        text,
        files: new Set(),
      });
    }
    const licenseText = textByHash.get(hash);
    licenseText.files.add(path.basename(file));
    if (!packageRecord.texts.includes(licenseText.id)) packageRecord.texts.push(licenseText.id);
  }
  if (packageRecord.texts.length === 0) {
    throw new Error(`No license text for ${id}`);
  }
  packages.push(packageRecord);
}

const npmReport = JSON.parse(run("pnpm", ["licenses", "list", "--prod", "--json"]));
for (const [licenseKey, entries] of Object.entries(npmReport)) {
  for (const entry of entries) {
    const { name, versions, paths } = entry;
    if (versions.length !== paths.length) {
      throw new Error(`pnpm path/version mismatch for ${name}`);
    }
    for (let i = 0; i < versions.length; i += 1) {
      const dir = paths[i];
      const packageJson = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8"));
      let license = licenseKey;
      let note = "";
      if (name === "khroma" && licenseKey === "Unknown") {
        license = "MIT*";
        note = "khroma has no license field in package.json; its bundled license file is MIT.";
      } else if (name === "format") {
        license = "MIT*";
        note =
          "format has no license field or license file in its npm tarball; its bundled README states MIT.";
      }
      addPackage(
        `npm:${name}@${versions[i]}`,
        name,
        versions[i],
        license,
        `https://www.npmjs.com/package/${name}/v/${versions[i]}`,
        licenseFilesForNpm(name, versions[i], dir),
      );
      if (note) packageNotes.push({ id: `npm:${name}@${versions[i]}`, note });
    }
  }
}

function licenseFilesForNpm(name, version, dir) {
  const key = `npm:${name}@${version}`;
  if (OVERRIDES[key]) return OVERRIDES[key].map((file) => path.join(OVERRIDES_DIR, file));
  const files = readPackageLicenseFiles(dir);
  if (files.length === 0) throw new Error(`Missing license file for ${key}`);
  return files;
}

const cargoMetadata = JSON.parse(
  run(
    "cargo",
    ["metadata", "--format-version", "1", "--filter-platform", "x86_64-pc-windows-msvc"],
    TAURI_DIR,
  ),
);
const cargoNodes = new Map(cargoMetadata.resolve.nodes.map((node) => [node.id, node]));
const cargoPackages = new Map(cargoMetadata.packages.map((pkg) => [pkg.id, pkg]));
const runtimeIds = new Set();
const cargoStack = [cargoMetadata.resolve.root];
while (cargoStack.length > 0) {
  const id = cargoStack.pop();
  if (runtimeIds.has(id)) continue;
  runtimeIds.add(id);
  const node = cargoNodes.get(id);
  if (!node) throw new Error(`Missing cargo resolve node ${id}`);
  for (const dep of node.deps) {
    // kind === null is a normal dependency. Build scripts and proc macros used
    // only by them are not part of the shipped binary.
    if (dep.dep_kinds.some((kind) => kind.kind === null)) cargoStack.push(dep.pkg);
  }
}
const runtimeCrates = [...runtimeIds]
  .map((id) => cargoPackages.get(id))
  .filter((pkg) => pkg.source !== null)
  .sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));
const buildOnlyCount = cargoMetadata.packages.length - runtimeCrates.length - 1;

for (const pkg of runtimeCrates) {
  const key = `cargo:${pkg.name}@${pkg.version}`;
  let files;
  if (OVERRIDES[key]) {
    files = OVERRIDES[key].map((file) => path.join(OVERRIDES_DIR, file));
  } else {
    files = readPackageLicenseFiles(path.dirname(pkg.manifest_path));
    if (files.length === 0) throw new Error(`Missing license file for ${key}`);
  }
  addPackage(
    key,
    pkg.name,
    pkg.version,
    pkg.license ?? "NOASSERTION",
    `https://crates.io/crates/${pkg.name}/${pkg.version}`,
    files,
  );
}

const npmCount = packages.filter((pkg) => pkg.id.startsWith("npm:")).length;
const cargoCount = packages.filter((pkg) => pkg.id.startsWith("cargo:")).length;
const sortedPackages = packages.sort(
  (a, b) =>
    Number(a.id.startsWith("cargo:")) - Number(b.id.startsWith("cargo:")) ||
    a.name.localeCompare(b.name) ||
    a.version.localeCompare(b.version),
);
const uniqueTexts = [...textByHash.values()];

const lines = [];
lines.push("# Third-Party Notices", "");
lines.push(
  `This file lists third-party software distributed with **一页如歌 / Pagelira 0.1.0** for Windows.`,
  `It was generated on ${GENERATED_DATE} by \`scripts/generate-third-party-notices.mjs\` from the installed production dependency trees.`,
  "",
  `- **npm / JavaScript runtime packages:** ${npmCount} package versions (\`pnpm licenses list --prod --json\`).`,
  `- **Rust runtime crates:** ${cargoCount} crate versions (\`cargo metadata --filter-platform x86_64-pc-windows-msvc\`; normal dependencies of the app crate). ${buildOnlyCount} build-only crates are not distributed and are omitted.`,
  `- **Distinct license texts:** ${uniqueTexts.length}, reproduced below.`,
  "",
  "Dev dependencies, build-only Rust crates, the Microsoft WebView2 Runtime, and installer-authoring tools are not listed here. The NSIS and WiX installer templates are derived from Tauri (MIT OR Apache-2.0); Tauri itself is included in the tables below.",
  "",
  "Each package links to the license text(s) shipped with it. For a package that offers several licenses, all license files found in its package are reproduced. Duplicate texts are printed once and share a `T###` identifier. A few tarballs ship no license file; those texts come from the upstream repository and are noted below.",
  "",
  "The license text at the top of this repository (`LICENSE`) is not repeated here. Third-party packages remain under their own terms. If this generated notice and a package's own license file differ, the package's own license file governs.",
  "",
);

function table(pkgFilter) {
  lines.push("| Package | Version | Declared license | Source | License texts |");
  lines.push("| --- | --- | --- | --- | --- |");
  for (const pkg of sortedPackages.filter(pkgFilter)) {
    const refs = pkg.texts.map((id) => `[${id}](#${id.toLowerCase()})`).join(", ");
    lines.push(
      `| \`${mdCell(pkg.name)}\` | ${mdCell(pkg.version)} | ${mdCell(pkg.license)} | [package page](${pkg.source}) | ${refs} |`,
    );
  }
  lines.push("");
}

lines.push("## npm / JavaScript packages", "");
table((pkg) => pkg.id.startsWith("npm:"));

if (packageNotes.length > 0) {
  lines.push("### Notes on package metadata", "");
  for (const { id, note } of packageNotes) lines.push(`- \`${id}\`: ${note}`);
  lines.push("");
}

lines.push("## Rust crates", "");
table((pkg) => pkg.id.startsWith("cargo:"));

lines.push("### Upstream license texts used for tarballs without a license file", "");
lines.push(
  "These eight package versions do not carry a standalone license file in the installed tarball. Their texts are checked in under `scripts/third-party-overrides/` and are reproduced below:",
  "",
  "- `format@0.2.2` — MIT, Copyright 2010–2026 Sami Samhuri — <https://github.com/samsonjs/format/blob/master/License.md>. Its bundled README also states MIT.",
  "- `remark-math@6.0.0` — MIT, Copyright (c) 2017 Junyoung Choi — <https://github.com/remarkjs/remark-math/blob/6.0.0/license>.",
  "- `alloc-stdlib@0.3.0` — BSD-3-Clause, Copyright (c) 2016 Dropbox, Inc. Same repository and license text as `alloc-no-stdlib`.",
  "- `defmt-parser@1.0.0` — MIT OR Apache-2.0, Copyright (c) Ferrous Systems — <https://github.com/knurling-rs/defmt>.",
  "- `selectors@0.38.0` — MPL-2.0, The Servo Project Developers — <https://github.com/servo/stylo>. The license text is the same MPL-2.0 text shipped by `cssparser@0.37.0`.",
  "- `webview2-com@0.39.1`, `webview2-com-macros@0.8.1`, `webview2-com-sys@0.39.1` — MIT, Copyright (c) 2021 Bill Avery — <https://github.com/wravery/webview2-rs/blob/master/LICENSE>.",
  "",
);

lines.push("## License texts", "");
for (const text of uniqueTexts) {
  lines.push(`<a id="${text.id.toLowerCase()}"></a>`, `### ${text.id}`, "");
  lines.push(
    `Original file name(s): ${[...text.files].map((name) => `\`${name}\``).join(", ")}`,
    "",
  );
  let longestTicks = 0;
  for (const match of text.text.matchAll(/`+/g))
    longestTicks = Math.max(longestTicks, match[0].length);
  const fence = "`".repeat(Math.max(3, longestTicks + 1));
  lines.push(`${fence}text`, text.text.trimEnd(), fence, "");
}

writeFileSync(OUT, `${lines.join("\n").trimEnd()}\n`, "utf8");
console.log(
  `wrote ${path.relative(ROOT, OUT)}: ${npmCount} npm packages, ${cargoCount} Rust crates, ${uniqueTexts.length} distinct license texts`,
);
