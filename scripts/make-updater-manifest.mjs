#!/usr/bin/env node
/**
 * Stage the signed Windows updater assets and write the static manifest that
 * Tauri's updater fetches from GitHub Releases.
 *
 * Run after `pnpm tauri build` with TAURI_SIGNING_PRIVATE_KEY and
 * TAURI_SIGNING_PRIVATE_KEY_PASSWORD set. Usage:
 *
 *   node scripts/make-updater-manifest.mjs [--notes "what changed"] [--repo owner/name]
 *
 * The default output is release/<version>/, which is git-ignored. Upload its
 * files to the matching GitHub Release and keep the release published (not a
 * draft) so the "latest" download URL resolves. GitHub replaces non-ASCII
 * asset names with underscores, so the staged copies use the Latin product
 * name (Pagelira) even though the local bundle files keep the Chinese name.
 */
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(
  readFileSync(join(ROOT, "apps/desktop/src-tauri/tauri.conf.json"), "utf8"),
);
const version = config.version;
const tag = `v${version}`;
const repo = process.env.GITHUB_REPOSITORY || "229Days/NewMD";
let notes = "";

for (let i = 2; i < process.argv.length; i += 1) {
  if (process.argv[i] === "--notes") notes = process.argv[++i] ?? "";
  else if (process.argv[i] === "--repo") repo = process.argv[++i] ?? repo;
  else throw new Error(`Unknown argument: ${process.argv[i]}`);
}

const bundleDir = join(ROOT, "apps/desktop/src-tauri/target/release/bundle");
const nsisDir = join(bundleDir, "nsis");
const msiDir = join(bundleDir, "msi");
const only = (dir, matches) => {
  const names = readdirSync(dir).filter(matches);
  if (names.length !== 1) throw new Error(`Expected one match in ${dir}, found ${names.length}`);
  return names[0];
};

const nsisFile = only(nsisDir, (name) => name.endsWith("_x64-setup.exe"));
const msiFile = only(msiDir, (name) => name.endsWith(".msi"));
const assets = [
  {
    role: "nsis",
    dir: nsisDir,
    file: nsisFile,
    uploadName: `Pagelira_${version}_x64-setup.exe`,
  },
  {
    role: "msi",
    dir: msiDir,
    file: msiFile,
    uploadName: `Pagelira_${version}_x64_zh-CN.msi`,
  },
];
const baseUrl = `https://github.com/${repo}/releases/download/${tag}/`;

const platforms = {};
for (const { role, dir, file, uploadName } of assets) {
  const installer = join(dir, file);
  const signature = join(dir, `${file}.sig`);
  if (!existsSync(installer) || !existsSync(signature)) {
    throw new Error(`Missing signed ${role} artifact: ${installer}`);
  }
  const signatureText = readFileSync(signature, "utf8").trim();
  if (signatureText === "") throw new Error(`Empty signature: ${signature}`);
  platforms[`windows-x86_64-${role}`] = {
    signature: signatureText,
    url: baseUrl + encodeURIComponent(uploadName),
  };
}
// An unpackaged dev run has no patched bundle type, so it falls back to the
// plain target key. Point that fallback at the NSIS bundle.
platforms["windows-x86_64"] = platforms["windows-x86_64-nsis"];

const stage = join(ROOT, "release", tag);
mkdirSync(stage, { recursive: true });
const staged = [];
for (const { dir, file, uploadName } of assets) {
  copyFileSync(join(dir, file), join(stage, uploadName));
  copyFileSync(join(dir, `${file}.sig`), join(stage, `${uploadName}.sig`));
  staged.push(uploadName, `${uploadName}.sig`);
}
const manifest = {
  version,
  notes,
  pub_date: new Date().toISOString(),
  platforms,
};
const manifestPath = join(stage, "latest.json");
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
const checksumLines = [...staged, "latest.json"].map((name) => {
  const digest = createHash("sha256")
    .update(readFileSync(join(stage, name)))
    .digest("hex");
  return `${digest.toUpperCase()}  ${name}`;
});
writeFileSync(join(stage, "SHA256SUMS.txt"), `${checksumLines.join("\n")}\n`, "utf8");

console.log(`wrote ${manifestPath}`);
console.log(`platforms: ${Object.keys(platforms).join(", ")}`);
console.log(`tag: ${tag}; GitHub repo: ${repo}`);
