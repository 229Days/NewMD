# 应用内更新与发布（Windows x64）

一页如歌从 0.1.0 起内置官方 `tauri-plugin-updater`。用户在「设置 → 更新」点
「检查更新」；有新版时显示版本与更新说明，再点「下载并安装」。下载进度、安装中和失败原因
都在同一处显示。检查是**手动触发**的，启动时不会悄悄联网。

## 运行时怎么工作

- 端点：`https://github.com/229Days/NewMD/releases/latest/download/latest.json`
- 公钥：`tauri.conf.json` 的 `plugins.updater.pubkey`；私钥只在构建机上，不随包。
- Rust 插件通过 HTTPS 取清单并下载，不经过 WebView 的 `connect-src`（所以生产 CSP 仍不含
  GitHub）；更新包是 Minisign 签名的，`requireSignedVersion` 还会把签名里绑定的版本与清单的
  `version` 对上，防止旧包冒充新版。
- Windows 用 `passive` 安装模式，安装后自动重启（`restartAfterInstall: true`；插件按 NSIS /
  MSI 调 `msiexec` 或 NSIS 的 `/UPDATE` 参数）。安装调用会退出当前进程，所以界面不会在
  Windows 上走到「已完成」那一帧。
- `latest.json` 同时给出 `windows-x86_64-nsis`、`windows-x86_64-msi` 和后备的
  `windows-x86_64`；已安装的 bundle 会按自己的安装器类型选前者，后备项指向 NSIS。两个安装包
  各有自己的签名。
- `@tauri-apps/plugin-updater` 和 `tauri-plugin-updater` 已在 `Cargo.lock` / `pnpm-lock.yaml`
  中钉在 2.13.1。`@tauri-apps/plugin-process` 没有加入：Windows 的更新由安装器自己重启，
  不需要额外的 relaunch 权限。
- 失败时设置面板显示 Tauri 返回的原文（例如没有发布时是 `Could not fetch a valid release JSON
from the remote`），不会卡在「正在检查」。

## 签名钥匙

Tauri 更新签名与 Windows 的 Authenticode 代码签名是**两回事**：本次没有购买代码签名证书，
SmartScreen 照旧可能提示。这个 Minisign 密钥只让已安装的 App 确认更新包来自发布者。

这台开发机已生成一套钥匙，位于用户主目录的 `.tauri` 下：

| 文件                                         | 用途                                             |
| -------------------------------------------- | ------------------------------------------------ |
| `%USERPROFILE%\.tauri\pagelira.key`          | 私钥（加密的），只用于构建，不进仓库             |
| `%USERPROFILE%\.tauri\pagelira.key.password` | 私钥密码，只在本机                               |
| `%USERPROFILE%\.tauri\pagelira.key.pub`      | 公钥；已按内容写进 `tauri.conf.json` 的 `pubkey` |

**请把私钥和密码一起备份到离线位置。** 丢了以后，已经装了 0.1.0 的用户无法再通过应用内更新
收到新版本，只能重新下载安装。密钥和 `release/` 都在 `.gitignore` 中（`*.key`、
`*.key.password`、`release/`）；不要把私钥或密码贴进 issue 或日志，放到 GitHub Actions 时只用
Repository secrets。

## 发一个版本

先改版本号（`package.json`、`apps/desktop/package.json`、`apps/desktop/src-tauri/Cargo.toml`
及 `Cargo.lock` 的 `newmd` 条目、`apps/desktop/src-tauri/tauri.conf.json`），然后在本机
PowerShell 里：

```powershell
$env:TAURI_SIGNING_PRIVATE_KEY = "$HOME\.tauri\pagelira.key"
$env:TAURI_SIGNING_PRIVATE_KEY_PASSWORD = Get-Content "$HOME\.tauri\pagelira.key.password" -Raw
pnpm tauri build
```

构建会照常在 `apps/desktop/src-tauri/target/release/bundle/` 下写 NSIS 和 MSI，并多写
`.sig`（`createUpdaterArtifacts: true`）。没有这两个环境变量时，Tauri 的签名步骤无法完成；
不要用未签名的包替代。

接着生成给 GitHub Releases 用的清单和待上传目录：

```powershell
node scripts/make-updater-manifest.mjs --notes "这一版改了什么"
```

得到 `release/v<版本号>/` 里的六个文件：

- `latest.json`（`version`、`notes`、`pub_date`、三个平台条目）
- `Pagelira_<版本号>_x64-setup.exe` 与同名 `.sig`
- `Pagelira_<版本号>_x64_zh-CN.msi` 与同名 `.sig`
- `SHA256SUMS.txt`（上面五个更新文件的 SHA-256）

**上传时用 `release/` 里的 Pagelira 命名，不要直接传 `target/release/bundle` 下的中文文件名。**
GitHub 会把非 ASCII 的 asset 文件名压成下划线（`一页如歌_0.1.0_x64-setup.exe` 会变成
`_0.1.0_x64-setup.exe`），而清单里的 URL 就会 404；v0.1.0 第一次上传踩过这个坑，已删掉错名
asset、重新上传并把 `latest.json` 的 URL 改为 ASCII 名。本地 bundle 仍保留产品中文名，只是
GitHub 上的 asset 改用拉丁名。

在 GitHub 建 `v<版本号>` 的 Release，把**六个文件全上传**并发布为 Latest（不要留成 draft）。
列表里的 URL 已按 `https://github.com/<repo>/releases/download/v<版本号>/<文件名>` 写好；默认仓库是
`229Days/NewMD`，其他 fork 用 `--repo owner/name` 或
`GITHUB_REPOSITORY` 改。`/releases/latest/download/latest.json` 只有在 Release 正式可见后才
会解析。

发布后从旧版本（例如 0.1.0）的「设置 → 更新」点一次检查并安装。**2026-12-21 已发布
[v0.1.0](https://github.com/229Days/NewMD/releases/tag/v0.1.0) 并确认 live 清单/所有 asset
URL 返回 200；但只在构建机上验证过检查入口/错误显示和签名产物的生成，发布后的同版自查还没有
在应用里点过。真实下载、签名验收和安装后的重启尚未走过，需要下一个版本才能真正验证。**

## 边界

- 只做 Windows x64；没有 ARM64、macOS 或 Linux 的更新包。
- 没有后台自动检查或自动下载；用户要点「检查更新」。
- 不做降级（默认比较仅接受更高 SemVer），安装模式是 passive，不走静默 /quiet。
- `latest.json` 的 `notes` 是纯文本，界面上用换行显示，不解析 Markdown。
