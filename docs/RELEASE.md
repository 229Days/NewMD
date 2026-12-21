# 一页如歌（Pagelira）发布清单（RELEASE）

> 给「发布一个能装、能发给别人试的版本」用的勾选表。设计与决策在
> [ADR-0001](adr/0001-typora-like-markdown-editor.md) 与
> [ADR-0005](adr/0005-export-and-experience.md)，会话交接在 [HANDOFF](HANDOFF.md)；
> 这里只回答「还差什么、怎么算做完」。**每一项都是一个可以独立验收的动作**，不是估计。
>
> 建立于 2026-12-09 ｜ HEAD `0e2c93f`。做完一项勾一项；有争议的回到 ADR，不要在这里改决定。

---

## 0. 复现基线

每片合入前都要能复现这一行（命令见 HANDOFF §7）：

```
pnpm test          core 474 / 42 文件，ui 88 / 14，export 56 / 4
pnpm typecheck     core / export / ui / desktop 四处 tsc --noEmit 全 0
prettier --check   全绿（packages 与 docs 两处）
cargo check        0
pnpm build         0（chunk 体积警告是已知的，见 §6）
pnpm tauri build   ✅ 0 —— NSIS 14.06 MiB + MSI 14.95 MiB 已产出（无 Authenticode 签名；HANDOFF §3.35）
golden             21 个语料，6 个带 .expected.md
```

数字会随切片增长；**变的是数字，不是「全绿」**。

---

## 1. 功能面：M6 最后一片

设计与顺序见 [ADR-0005 §2.15](adr/0005-export-and-experience.md#215-切片的次序)。

- [x] **⑤ Markdown + zip**（§2.11）—— `3ffac01`。验收仍欠一次真机：导出的 zip 解压后 `.md`
      在 GitHub / VS Code / Obsidian 里可读、图片齐全（已进 §2 手测表）。
- [x] **⑥ DOCX**（§2.10）—— `8a3a9d2`。验收仍欠一次真机：**Word 打开结构正确**（ADR-0005 的
      两条验收之一）；表格、列表、脚注、图片各验一遍（已进 §2 手测表）。
      已知取舍：公式是 LaTeX 源码、Mermaid 走 PNG。
- [x] **⑦ 专注模式 / 打字机模式**（§2.12）—— `c216a03`。验收仍欠真机：WYSIWYG 与源码模式行为
      一致；关掉开关后滚动行为复原（已进 §2 手测表）。
- [x] **⑧ 拼写检查开关**（§2.13）—— `d8d9aa3`。验收仍欠真机：开关生效、刷新后保留；
      界面如实说明「英文有效，中文不适用」（已进 §2 手测表）。
- [x] **⑨ 打包安装**（§2.15）—— `pnpm tauri build` 在 vcvars64 环境通过；2026-12-20 修完盲测并
      补文件关联 / 中文未命名，2026-12-21 加专属 Markdown 文件图标、安装器主题和自动首选非 C 盘
      目录后重打包，又加入 MITNC 许可证、第三方 NOTICE、生产 CSP 与内置 Tauri 更新，产出 NSIS
      `一页如歌_0.1.0_x64-setup.exe`（14.06 MiB）与 MSI `一页如歌_0.1.0_x64_zh-CN.msi`
      （14.95 MiB）；哈希、缓存与修复见 HANDOFF §3.35 / §3.33 / §3.31 / §3.30 / §3.29 / §3.21。
      干净 Hyper-V Windows 11 26H2 VM 的 NSIS / MSI 安装、启动、打开样张、四种导出和卸载已走，
      见 HANDOFF §3.29 与下方「安装包」项。

---

## 2. 真机手测（自动化看不到的）

一台**没有开发环境**的 Windows 机器或虚拟机。以下每一条都是已知的「测试测不到」，
来源按括号追。

> 操作步骤、预期结果、样张与记录模板见 [MANUAL-TEST.md](MANUAL-TEST.md)；本节是验收项总表。

- [ ] **中文输入法**：WYSIWYG 与源码模式各打一段中文，含候选词、上屏、退格、撤销。
      （ADR-0001 §4 原本每个里程碑都要求，从未执行过。）
- [ ] **PDF 导出**：中文段落跨页正确、标题不带孤行、代码块与表格不被腰斩；
      系统字体正常；对话框里选「Microsoft Print to PDF」能落盘。（ADR-0005 §2.9 / §3）
- [ ] **打印对话框的筛选名**：插图时对话框写的是图片，导出时写的是 HTML/PDF，不是全都 "Markdown"。
      （切片 ③ 修了一个真 bug，但只有真窗口看得见。）
- [ ] **Markdown 压缩包**：解压后 `.md` 在 GitHub / VS Code / Obsidian 里可读、图片齐全；
      引用了文档目录之上（`../`）的图片时，报告如实说明少了哪张。（切片 ⑤）
- [ ] **DOCX 在 Word 里打开**：标题进导航窗格、列表编号正确（含 `3.` 这样的起点）、表格与脚注在、
      图片在、公式以 LaTeX 源码呈现、Mermaid 是真图。（切片 ⑥；ADR-0005 的验收之一）
- [ ] **WYSIWYG 滚动**：比窗口高的文档能滚到底。（切片 ① 修过，没在真浏览器量过。）
- [ ] **Mermaid 画成功那一支**：能出图；画不出来时保留源码并标错。（jsdom 只有失败分支。）
- [ ] **原生保存/打开对话框**：默认文件名、扩展名、取消不写盘。
- [ ] **拖拽与粘贴图片**：落到 `./assets/`，Markdown 里是相对路径。
- [ ] **设置面板改快捷键**：改完立即生效，重启后保留；清空等于解绑。
- [ ] **深色主题**：编辑器、导出 HTML、打印 PDF 三处各自可读。
- [ ] **多光标三个 Alt 手势**：Alt+点击、Alt 拖拽、`crosshairCursor()` 十字提示。（ADR-0004）
- [ ] **专注 / 打字机（⑦ 之后）**：长文档里的滚动跟随。
- [ ] **拼写检查（⑧ 之后）**：英文误拼有红线，关掉后消失。
- [x] **安装包**（2026-12-21 干净 Win11 26H2 VM，HANDOFF §3.29）：NSIS 与 MSI 都完成安装、启动、
      打开样张与卸载；NSIS 走通 HTML / PDF / DOCX / ZIP 四种导出。文件关联、快捷方式与卸载残留
      逐项核对；MSI 卸载保留的两个 app data 目录已按要求记录。MSI 用提权 `/qn`，未目视 UAC。
- [ ] **Markdown 文件关联**：新装时「文件关联」页默认勾选；`.md` / `.markdown` 出现在打开方式里；
      Windows 已有其他默认时，在「设置 → 默认应用」里确认一次。
- [ ] **Markdown 文件图标**：把 `.md` 设为「一页如歌」后，桌面 / 资源管理器里的文件是专属的
      奶白折页 + 墨蓝 M↓ 小徽章，不是通用空白页，也不是软件本身的墨蓝大图标。

---

## 3. 发布合规与身份

- [x] **`LICENSE`** —— 2026-12-21 采用 **MIT + NO CLAUDE License（MITNC-1.0）**，版权人
      `Pagelira contributors`（HANDOFF §3.30）。它是 **source-available、非 OSI 开源**；不能改成
      “MIT”或“Open Source”。`LICENSE.txt` 已随 NSIS / MSI 安装到安装目录，卸载器会一并删掉；
      package / Cargo 元数据与 README 已同步。
- [x] **产品名与图标** —— 产品名 2026-12-19 定为**一页如歌**（拉丁名 **Pagelira**，中文优先；
      HANDOFF §3.22）；同日图标定为折页 + Markdown 的 **M↓**（§3.23），旧蓝圆 M 已换掉。
- [x] **版本号** —— 2026-12-21 决定保持 `0.1.0`，作为首个可安装版本（HANDOFF §3.33）。
- [x] **README** —— 2026-12-21 用干净 VM 的 `feature-tour.md` 画面补了
      [编辑器截图](screenshots/editor.png)；状态改为六项里程碑实现已交付、发布验收进行中；
      Known gaps 删掉「没有截图」（HANDOFF §3.32）。
- [x] **ADR 同步** —— 2026-12-21 在 ADR-0001 §4 补「实现状态」并记入变更日志：M1–M6 交付物已
      实现、M6 切片收口；同时明确这**不等于验收全绿**（HANDOFF §3.32）。
- [x] **第三方许可** —— 2026-12-21 生成 `THIRD_PARTY_NOTICES.md`：加入 updater 依赖后现为 295 个
      npm 生产包版本、280 个 Rust runtime crate 版本、287 份去重许可原文，附 8 个 tarball 缺
      license 文件的上游补充
      （HANDOFF §3.31）。`THIRD_PARTY_NOTICES.txt` 与 `LICENSE.txt` 一起由 NSIS / MSI 安装到
      安装目录，卸载器会删掉；`pnpm notices` 可重生成。
- [x] **CSP** —— 2026-12-21 `tauri.conf.json` 的生产 `csp` 从 `null` 换成指令表：脚本仅 self + `wasm-unsafe-eval`（Shiki），无 `unsafe-eval` / inline script；`connect-src` 仅 self 与
      `ipc: http://ipc.localhost`，对象与表单禁掉；图片/字体只留 data/blob/self。`style-src`
      保留 `unsafe-inline` 是用户动态 CSS 与 React 样式所必需。`devCsp` 只给 Vite HMR 放宽。
      WebView2 实测响应头、开样张 0 个 CSP violation（HANDOFF §3.33）。

---

## 4. 分发决策（需要拍板，不是代码量）

- [x] **代码签名** —— 2026-12-21 决定 0.1.0 **不做 Windows Authenticode 代码签名**，接受
      SmartScreen 提示；没有购买证书。更新包的 Minisign 签名是另一回事（§3.35）。
- [x] **自动更新** —— 2026-12-21 决定内置 **Tauri updater**（`tauri-plugin-updater` 2.13.1）：
      设置面板手动检查，GitHub Releases 的静态 `latest.json`，Minisign 验签 +
      `requireSignedVersion`，Windows passive 安装后自动重启。操作见
      [UPDATER](UPDATER.md) 与 HANDOFF §3.35。v0.1.0 已发布；**还没有更高版本可做端到端下载/
      安装/重启验收**，等下一次发版补上。
- [x] **发布渠道** —— 2026-12-21 决定 **GitHub Releases**（公开仓库）。本地已生成带
      `latest.json` 的 `release/v0.1.0/` 待上传目录，并已 push、发布
      <https://github.com/229Days/NewMD/releases/tag/v0.1.0>；6 个 asset 与 live 下载已核验，
      ASCII 文件名修复见 HANDOFF §3.36。
- [x] **架构与运行时** —— 2026-12-21 决定只做 **Windows x64**；WebView2 系统已有就用，缺失时
      用当前安装器的 `downloadBootstrapper` 下载。不做 ARM64。
- [x] **安装包验收** —— 见 §2 最后一条；它同时是 ⑨ 的验收。2026-12-21 CSP 后又在干净 VM 用
      最终 NSIS 重走四种导出，HTML / ZIP / DOCX / PDF 全部生成（HANDOFF §3.34）；MSI 沿用
      §3.29 / §3.31 的安装、卸载与法律文件验收，CSP 后没有重装 MSI。
- [x] **构建环境** —— MSVC C++ 工具链与 Tauri 打包工具（NSIS 3.11 / WiX 3.14 /
      `nsis_tauri_utils.dll`）都已就位；`pnpm tauri build` 于 2026-12-19 产出 NSIS + MSI，见 HANDOFF §3.21。

---

## 5. 可选的质量投资（没选，但会改变「敢不敢发」）

- [ ] **E2E / Playwright**（HANDOFF §5.1）—— 2–4 次会话的独立工程；M1–M5 的 ✅ 都不含它。
- [ ] **§5.2 小修清账**（HANDOFF §5.2）—— 死 key、找替换「N/M」计数、chunk 体积、死恢复缓冲。
      其中 `saveRecoveryBuffer` 是**没人调的死代码**，而「未保存内容恢复」由 session 快照承担
      （`session.ts` 已实现并会提示）—— 所以这一条是清账，不是缺口。
- [ ] **崩溃恢复的真机验证** —— 杀进程后重开，未保存的标签回来（session 快照的实际效果）。

---

## 6. 会带着上线的已知取舍（决策，不是 bug）

- WYSIWYG 里 GFM 任务列表**没有勾选框**（ADR-0005 §3）。
- 导出物里**跨文档相对链接**仍是相对路径（ADR-0005 §5）。
- 裸 `html` 不进导出物（有意，安全侧）。
- DOCX 里**公式是 LaTeX 源码**、Mermaid 是 PNG。
- HTML 导出物是**单一主题**的，深色 HTML 贴进白底环境会看到深色纸；**PDF 固定浅色纸**，
  不随编辑主题变（WebView2 的打印预览不带深色背景）。
- `pnpm build` 产物 16.2 MB / 371 个 chunk（Shiki 全量，已拍板保持）。
- 拼写检查对中文**不适用**，界面会说明。

---

## 7. 完成定义

| 版本                         | 条件                                  | 估计（2026-12-09） |
| ---------------------------- | ------------------------------------- | ------------------ |
| 功能完成                     | §1 最后一片（⑨ 打包）                 | ~1–3 次会话        |
| 自己日常用                   | §1 全勾 + §2 全过 + 安装包能装能跑    | ~2–4 次会话        |
| **可发给别人试（「上线」）** | §1 全勾 + §2 全过 + §3 全勾 + §4 已决 | **~3–5 次会话**    |
| 发布级（含回归网）           | 以上 + §5 的 E2E                      | +2–4 次会话        |

安装包已在干净 Win11 26H2 VM 上装、启动、打开样张、导出和卸载（HANDOFF §3.29）。剩下两个
真正的风险：

1. **全量手测还没闭环** —— 干净 VM 只覆盖了发布验收的安装 / 启动 / 导出 / 卸载；其余 P1、多语言、
   输入法、Word 重开等仍未全部重走，也没有 E2E。
2. **不签名就会被 SmartScreen 拦** —— 这是发行决策，早定早省事。
