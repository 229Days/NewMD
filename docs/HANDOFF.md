# 一页如歌（Pagelira）交接文档（HANDOFF）

> 给下一个 Claude Code 会话用：读完本文件即可接着干，不必重读整个仓库。
> 更新时间：2026-12-21（第三方 NOTICE、CSP、释放决策、内置 Tauri 更新）｜ 代码基线：`98d7763`
> ⚠️ 仓库是 **public** 的 —— 任何文档、注释、提交信息里都不要写本机绝对路径、
> token、密钥、账号。（上一版交接文档里的本机路径已在首次 push 前抹掉，别写回去。）
>
> 📦 「距离能发给别人还差什么」看 [RELEASE.md](RELEASE.md)（勾选表）；本文件回答「现在在哪、
> 下一片做什么」。
> 🧭 Git：`main` @ `origin/main`，public 仓库；交接时工作区干净。起手命令与提交约定见 §7.1。

---

## 1. 项目是什么、现在到哪了

**目标**：仿 Typora 的 Markdown 编辑器（Windows 桌面），真 WYSIWYG + 源码模式切换，
产出的 `.md` 在 GitHub / VS Code / Obsidian 中可读。产品名 **一页如歌**（拉丁名 **Pagelira**；
原代号 NewMD）。

**形态**：Tauri 2 桌面壳 + 纯 Web 核心（React 19 + TS strict + Vite + Zustand + Tailwind 4）。
**架构权威文档**：[docs/adr/0001-typora-like-markdown-editor.md](docs/adr/0001-typora-like-markdown-editor.md)
（ADR-0001，已接受；进度、验收、未决问题都以它为准）。另有四份局部 ADR：
[0002 `[TOC]`](docs/adr/0002-toc-directive.md)、
[0003 重命名引用重写](docs/adr/0003-rename-reference-rewrite.md)、
[0004 多光标范围](docs/adr/0004-multi-cursor-scope.md)、
[0005 M6 导出与体验](docs/adr/0005-export-and-experience.md)。

**进度**（ADR §4 里程碑）：

| 里程碑                                  | 状态                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| M1 壳与文件 IO                          | ✅                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| M2 WYSIWYG 核心                         | ✅                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| M3 源码模式与多标签                     | ✅                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| M4 工作区与外观                         | ✅                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| M5 扩展渲染                             | ✅ 七片全部合入（见 §3.1）                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **v1.0 功能缺口**（用户本轮圈定的范围） | ✅ **7 项全部收口**：拖拽 `d1c1a1d`、本地路径插入 `146452b`、front matter 编辑 `a370e1a`、Shiki 高亮 `8d7d81c`、`[TOC]` 目录 `190d1cc` + `5e35a48`、重命名引用重写 `bb51e9b` `52198e5` `4ff3af9` `12738ae` `b7d3bbe` `ed5f6b9`（ADR-0003）、**多光标** `3694e03`（ADR-0004 —— 源码模式做，WYSIWYG **明确不做**）。见 §4                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| M6 导出与体验                           | 🟡 **①–⑨ 已走完：安装包已产出（NSIS + MSI），干净 VM 验收已走（§3.29）** —— 设计全在 [ADR-0005](docs/adr/0005-export-and-experience.md)（七条决策 + 九片切分，见 §6）。① 号切片（正文样式表）`475c42f`（§3.11），② 号切片（`packages/export` + `@newmd/core/document` + MD→HTML 序列化器）`08cbcb4` `240fd92` `cfbd7f6`（§3.12），③ 号切片（HTML 导出的通路：导出下拉 + 保存对话框 + 写盘）`b3b3c7f`（§3.13），④ 号切片（PDF：隐藏 iframe + 系统打印）`30dab97`（§3.14），⑤ 号切片（Markdown + zip）`3ffac01`（§3.15），⑥ 号切片（DOCX）`8a3a9d2`（§3.16），⑦ 号切片（专注 / 打字机模式）`c216a03`（§3.17），⑧ 号切片（拼写检查开关）`d8d9aa3`（§3.18），⑨ 号切片（打包）在 vcvars64 环境里 `pnpm tauri build` 通过，预置缓存后产出 `NewMD_0.1.0_x64-setup.exe` 与 `NewMD_0.1.0_x64_en-US.msi`（§3.21）；2026-12-19 定名 **一页如歌**（拉丁名 **Pagelira**）并重打包（§3.22），同日图标换成折页 + M↓（§3.23）；2026-12-20 修完真机报告（§3.24），又修盲测（§3.25），再补安装时文件关联与中文未命名（§3.26），2026-12-21 加 Markdown 文件专属文档图标（§3.27），同日晚安装器主题刷新 + 自动首选非 C 盘目录（§3.28）；2026-12-21 在干净 Win11 26H2 VM 上完成 NSIS / MSI 安装、启动、打开样张、NSIS 四种导出和卸载验收（§3.29），其余真机手测仍未做 |

**验证基线（HEAD = `e929f3a` —— 最后一次改代码的提交）**：

| 检查                       | 结果                                                                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------------------- |
| `pnpm test`                | core **474** / 42 文件，ui **88** / 14 文件，export **56** / 4 文件（含新增更新界面测试） 全绿          |
| `pnpm typecheck`           | core / export / ui / desktop 四处 `tsc --noEmit` 全 0                                                   |
| prettier `--check`         | 全绿                                                                                                    |
| `cargo check`（src-tauri） | 0                                                                                                       |
| `pnpm build`               | 0（有 chunk 体积警告，见 §5.2；Shiki 让产物从 5.2 MB 涨到 16.2 MB，见 §3.5）                            |
| `pnpm tauri build`         | ✅ **0**（2026-12-21 更新签名包）—— NSIS 14.06 MiB、MSI 14.95 MiB 已产出（未 Authenticode 签名；§3.35） |
| golden                     | `packages/core/tests/golden/` **21 个语料**，其中 6 个带 `.expected.md`（⑧ 不碰语法，未增）             |

**每改一行都应复现这一基线**，命令见 §7。

**最近提交**（新到旧；列表截至本文档写作时，最新一条用 `git log -1` 看）：

```
0a88285 Write down what the first packaging run found (M6 slice ⑨ docs)
675ecdc Write down what the eighth slice settled (M6 slice ⑧ docs)
d8d9aa3 Give spellcheck a switch, and say what it cannot do (M6 slice ⑧)
c216a03 Dim the page around the caret, and keep it in the middle (M6 slice ⑦)
8a3a9d2 Make a Word file out of the document (M6 slice ⑥)
3ffac01 Zip the document up with its pictures (M6 slice ⑤)
30dab97 Print the page the export already writes (M6 slice ④)
b3b3c7f Carry the page out of the app (M6 slice ③)
8457f93 Write down what the second slice settled (ADR-0005 §2.4 / §2.6 落地补记)
cfbd7f6 Carry the pictures into the page (M6 slice ②.3)
240fd92 Draw the formulas and the diagrams in the export (M6 slice ②.2)
08cbcb4 Open a second door onto core, and write the HTML export behind it (M6 slice ②.1)
2bf70b5 Bring HANDOFF.md up to date (M6 slice ① merged)
475c42f Give the document a stylesheet, and give the WYSIWYG body its scroll container
ffcf358 Decide how M6 exports, and write down what the milestone actually is (ADR-0005)
a7d84cb Close out HANDOFF.md for the gap list being empty
3694e03 Give source mode more than one caret, and Alt the one key that grows it
9cf78ad Bring HANDOFF.md up to date (6/6 v1.0 gaps, one left)
ed5f6b9 Let a row in the tree be renamed, and refuse the names that cannot be
b7d3bbe Move the tabs, the tree and the disk in the one order that holds
12738ae Land a rename's rewrite where each document actually lives
4ff3af9 Respell a document's links when the file they point at moves
52198e5 Write a destination relative to the document that carries it
bb51e9b Decide how a rename rewrites the references (ADR-0003)
5e35a48 Draw [TOC] as a list the reader can jump from (v1.0 gap: [TOC] 目录)
190d1cc Give [TOC] a node of its own, so a save stops escaping it
163f908 Bring HANDOFF.md up to date (4/6 v1.0 gaps)
8d7d81c Colour fenced code with Shiki (v1.0 gap: Shiki 代码高亮)
a370e1a Let the reader edit front matter in place (v1.0 gap: front matter 可视化编辑)
ccda530 Bring HANDOFF.md up to date (M5 done, 2/6 v1.0 gaps)
146452b Insert an image picked from disk (v1.0 gap: 本地路径插入)
d1c1a1d Accept a dropped image into ./assets/ (v1.0 gap: 拖拽)
167dc62 Save a pasted image beside its file (M5 slice 7)
febc121 Draw mermaid fences as diagrams (M5 slice 6)
eee95f9 Show YAML front matter as a block (M5 slice 5)
cc75d2b Add KaTeX math rendering (M5 slice 4)
138e0d1 Pin footnotes end to end (M5 slice 3)
baa22d8 Add ^sup^ and ~sub~ as editable marks (M5 slice 2)
4241a24 Add ==highlight== as an editable mark (M5 slice 1)
4f84011 Add README
b88df55 Initial commit: NewMD through M4
```

---

## 2. 硬约束（违反即返工）

1. **Milkdown / CodeMirror / ProseMirror 调用全部收敛在 `packages/core/src/editor/`**（ADR §2.3）。
   UI 只能看 `MarkdownSurface` / `MarkdownEditorHandle`，不得 import 引擎包。换引擎只改这一层。
   - **边界画在 `src/`，不在 `tests/`**：`packages/core/tests/multi-cursor.test.ts` 直接 import 了
     `@codemirror/state` / `@codemirror/view`（全仓测试里就这么一处，§3.8 讲了为什么非这样不可）。
     这不违反本条 —— 但它也不该变成习惯：能走 handle 观察的就走 handle。
   - **`@newmd/core/document` 是这条边界的第二道门**（② 号切片立的，ADR-0005 §2.4）：从它出发能走到的
     东西，一律不许 import Milkdown / CodeMirror / ProseMirror。守卫是
     `tests/document-subpath.test.ts`（走 import 图，连 `import()` 也跟）—— 往门里加文件要在它的
     `EXPECTED_FILES` 里登记，否则守卫红。
2. **golden 语料是合并硬门槛**（ADR §2.10）：`md → ProseMirror doc → md` 必须字节级一致。
   **任何新的 _语法_**（不是新的渲染方式）都要：往 `packages/core/tests/golden/` 补语料 +
   在 `tests/golden.ts` 的 `EXERCISES` 里登记对应 mdast 节点类型
   （节点类型必须落在 `parse()` ∪ `parseTransformed()` 的并集里，否则守卫会红）。
3. **不得破坏** open / save / autosave / session / recovery 链路与既有测试
   （当前数量见 §1「验证基线」，别在这里再抄一份会过期的数字）。
4. **文案双 locale 外置**：`packages/core/src/locales/{zh-CN,en-US}.json`，两套 key 集合必须一致
   （`i18n-coverage.test.ts` 守着），新 key 按字母序插入。React 侧只能通过 `useT()` 拿 `t`。
   - **今天踩到的新规则**：`leaves no raw copy in a ternary or nullish operand` 这一条的正则是
     `[?:]` 后紧跟字符串字面量 —— 也就是说 **UI 层（`packages/ui/src`、`apps/desktop/src`）
     里任何一个 `key: "字面量"` 都会被判违规**（今天 `{ name: "Images", … }` 就红了）。
     修法：值走 `t("…")`，或把常量搬到 `packages/core/src`（core 不受这条管）。
   - `name` **不在** `UI_SLOTS` 里，所以 `name: "…"` 触发的是上面那条 ternary 规则，
     不是 UI-slot 规则 —— 两条规则的落点不同，别改错地方。
5. **`packages/core` 不得 import Tauri API** —— 必须能在纯浏览器里跑与测。平台能力走
   `PlatformAdapter`（`packages/core/src/platform/`）。
6. **新增平台能力的固定流程**（有 `readBinaryFile` 的先例可抄）：
   `platform/types.ts` 加签名 → `platform/browser.ts` 与 `apps/desktop/src/platform/tauri.ts` 双侧实现
   → **7 个 fake 适配器**同步补占位：`packages/core/tests/` 下的
   `appdata / file-tree / locale / paste-image / session-tabs / tabs` 六个测试文件，
   外加 `packages/ui/tests/helpers/platform.ts` —— 少一个就编译不过 → 需要 Rust 的话
   `apps/desktop/src-tauri/src/commands/fs.rs` 加命令并在 `lib.rs` 的 `invoke_handler` 里注册。
7. **工程产物用英文**（代码、标识符、注释、测试名、README）；**与用户对话用中文**。
8. **工作方式**：red-green-refactor 纵向切片（`/tdd`），一次一片，先写失败测试。
   按 CLAUDE.md 路由：规划 → `/grill-with-docs`，实现 → `/tdd`，bug → `/diagnose`，
   会话结束 → `/handoff`，快问快答 → `/caveman`；一轮只调一个 skill。

---

## 3. 本轮交付了什么

### 3.1 M5「扩展渲染」七片（全部合入，见 §1 提交列表）

KaTeX 数学、`^sup^` / `~sub~`、`==highlight==`、脚注、YAML front matter 块、Mermaid、
图片粘贴落 `./assets/`。新增测试：`math.test.ts`、`inline-marks.test.ts`、`super-sub.test.ts`、
`footnotes.test.ts`、`front-matter.test.ts`、`mermaid.test.ts`、`paste-image.test.ts`。

### 3.2 v1.0 第 1 片：拖拽落盘（`d1c1a1d`）

| 落点                             | 内容                                                                                                        |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `core/src/editor/surface.ts`     | 在 `options.parent` 上挂 **capture** 的 `dragover` / `drop`（连同原有的 `paste`）；`destroy()` 三个都要解绑 |
| `core/src/editor/paste-image.ts` | `imageFilesIn()`（一次拖多张，按选择顺序）、`carriesFiles()`；与 `savePastedImage()` 共用写盘与错误路径     |
| `core/tests/paste-image.test.ts` | `describe.each(["wysiwyg","source"])` 双引擎各 5 条                                                         |

**为什么是 capture 监听挂在 `parent` 上**：两个引擎各自在更深一层的 editable 上绑自己的 handler，
在 host 上用 capture 就一定先于它们跑；`stopPropagation` 一停，对面引擎就听不到。
**一个实现覆盖两个引擎**，不用写两遍。

### 3.3 v1.0 第 2 片：本地路径插入（`146452b`）

| 落点                                                                               | 内容                                                                                                                                                                 |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `core/src/editor/paste-image.ts` `saveLocalImage()`                                | 从盘上读图 → 拷进文档旁的 `./assets/` → 返回相对路径。**保留读者原文件名**（粘贴的字节匿名才用时间戳名）；同名被占才退到 `YYYYMMDD-HHmmss-<hash8>`；源就是目标时不拷 |
| `platform/types.ts` + `browser.ts` + `tauri.ts`                                    | 新增 `readBinaryFile(path): Promise<Uint8Array>`（与 `readTextFile` 分开：图片经字符串就是一次有损转码）                                                             |
| `src-tauri/src/commands/fs.rs` `read_binary_file`                                  | 返回 **`BinaryFileDto { bytes }`** 而不是裸 `Vec<u8>` —— 裸 `Vec<u8>` 在 IPC 上有 `Raw` / `Json` 两种落法，`invoke` 侧不该猜                                         |
| `core/src/stores/ui.ts`                                                            | `imageInsert: { image, seq }` + `requestImageInsert()`，**照抄 `RevealRequest` 的模式**（`seq` 用来区分两次相同请求）                                                |
| `ui/src/components/EditorPane.tsx`                                                 | `useEffect` 订阅 `imageInsert` → `handleRef.current.insertImage(...)`（surface 是 EditorPane 私有的，外部进不去）                                                    |
| `ui/src/actions.ts` `handleInsertLocalImage()`                                     | 未保存的文档直接 toast 拒绝（没有 `./assets/` 可写）；picker 取消什么都不做；失败走 `report()`                                                                       |
| `core/src/hotkeys.ts` + `ui/hooks/useAppHooks.ts`                                  | 新动作 `insertImage`，默认 `Mod+Shift+I`，`firesInEditable: true`                                                                                                    |
| `core/src/editor/index.ts`                                                         | barrel 补导出 `saveLocalImage` / `ImageTarget`（**不是引擎形状的东西**，barrel 的 JSDoc 已写明这个区分）                                                             |
| `core/tests/local-image.test.ts`（5 条）、`ui/tests/insert-image.test.tsx`（4 条） | 保留原名 / 撞名退时间戳名 / 已在 `./assets/` 不重拷 / 读不到 / 没有父目录；以及 UI 四态（写入、未保存拒开 picker、取消无副作用、写失败报错）                         |

新增 locale key：`actions.insertImage`、`editor.needsSaveFirst`、`editor.imageFilter`、
`hotkeys.insertImage`（两套 JSON 各一份）。

**这一片没有加 golden 语料** —— 两种入口产出的都是已有的 `![](./assets/…)` 图片语法，
不构成新语法（见 §2 约束 2 的分界）。

### 3.4 v1.0 第 3 片：front matter 就地编辑（`a370e1a`）

全部落在 `core/src/editor/wysiwyg.ts` + `core/tests/front-matter.test.ts`（新增 3 条，共 6 条）。
**引擎之外一行没动**，也**没有新文案**（行里显示的是读者自己写的字）。

| 落点                                                 | 内容                                                                                                               |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `frontMatterRows()` / `editableFrontMatterRows()`    | 从原 `toDOM` 内联体里抽出来的两个函数：前者=`toDOM`（复制/导出走它，**不带光标**），后者给每行加 `contenteditable` |
| `frontMatterView = $view(frontMatterSchema.node, …)` | 节点视图，`.use(frontMatterView)` 注册                                                                             |
| `update`                                             | 只有当「行拼起来」与节点 `value` 不一致时才重建 DOM（撤销 / 切标签 / `setContent` 会不一致，恰好就是该重建的时刻） |
| `stopEvent: () => true`                              | 面板内的事件归读者，不归 ProseMirror                                                                               |
| `onKeyDown`（Enter）                                 | `preventDefault` + 在**行内**插入 `\n` 文本节点 + 手工调 `onInput()`                                               |

**为什么写回仍然是「视图」而不是解析器**：进去的是「各行按 `\n` join」，出来的还是它 ——
和 `toDOM` 拆的、`parseDOM` 拼的是同一次拆分。全程**不把 YAML 当 YAML 读**，所以注释、
缩进列表项、`description` 里的冒号都不会被「理解」掉。golden 的 `front-matter.md` 因此继续字节一致，
**没有新语法 → 没加语料**（§2 约束 2 的分界）。

**Enter 为什么必须自己接**：浏览器的默认行为是把行 `div` **拆成旁边第二个** `div`，
那个兄弟上**没有 `data-line`**，`shown()` 读不到，下一次保存就**静默丢行**。
在行内插 `\n`（面板的 `white-space: pre-wrap` 会继承下来）对读者是同一个换行，
却让 Backspace / Delete 删换行仍然交给浏览器 —— 它们本来就做对了。

**已知未覆盖**：往行里**粘贴多行文本**没接管，Firefox 会把换行变成 `<br>`（`textContent` 读不到）。
要补就在面板上加 `paste` 监听，`preventDefault` 后自己 `insertNode(createTextNode(text))`。
jsdom **没有 `ClipboardEvent` / `DataTransfer`**（实测 `typeof` 均为 `undefined`），
写测试只能用假事件对象，届时自己判断值不值得。

### 3.5 v1.0 第 4 片：Shiki 代码高亮（`8d7d81c`）

`core/src/editor/highlight.ts`（新）+ `highlight.css`（新）+ `wysiwyg.ts` 里的 `codeHighlight()`

- `core/tests/highlight.test.ts`（新，6 条）。依赖 `shiki@^4.5.0` 装在 `packages/core`。
  **没有新语法 → 没加语料**；**没有新文案**（高亮不产生可见文字）。

| 落点                    | 内容                                                                                                     |
| ----------------------- | -------------------------------------------------------------------------------------------------------- |
| `highlight(code, lang)` | 走 `codeToTokens`（双主题 `github-light` / `github-dark`），返回 `{ offset, text, style }[]`；**有缓存** |
| `highlighted(...)`      | 同步读缓存，返回 `undefined` = 还没好、`null` = 永远好不了（**两者必须分开**，画帧的人得区分）           |
| `codeHighlight()`       | `$prose` 插件：`Decoration.inline` 逐 token 上色，`data-newmd-token` + `style` 两个属性                  |
| `highlight.css`         | `[data-theme="dark"] [data-newmd-token] { color: var(--shiki-dark) !important }` —— 暗色半边就这一条规则 |
| `ensure(view)`          | 文档变了才去问 Shiki；`Promise.all` 全部回来后才 dispatch 一次刷新                                       |

**为什么是装饰器而不是 NodeView**：代码块必须还是读者自己的文本 —— 原地可编辑、一条撤销栈、
和别的块走同一个序列化器。NodeView 要亲手把这四样一一交还，而第一个会坏的就是 round-trip 门槛。
装饰器只说「这一段怎么画」，文档一个字没动 —— 所以 `getContent()` **根本看不出高亮有没有跑过**，
测试只能问 DOM（这也是 `tests/highlight.test.ts` 的断言全在 DOM 上的原因）。

**异步，而且是「陈旧」而不是「空白」**：一次按键让整块 token 全部作废。等新 token 时先把颜色清掉，
等于每个字符都在光标周围重建 span。所以旧装饰器**跟着 `tr.mapping` 平移**留在屏上，新 token 到了再换。
两个防抖条件：`signature` 变了才重新问；回来时若文档已再度变化就**丢掉这次刷新**（谁持有文档谁刷）。
再有一条：**整个文档的围栏都回来才重绘**，否则慢一拍的块会在邻居刷新时丢掉颜色。

**主题为什么不用重算**：每个 token 同时带 `color`（亮色）与 `--shiki-dark`（暗色），
`[data-theme]` 翻转时由 CSS 读第二个。这比 mermaid 的处境好 —— mermaid 的颜色已经被库烤进 SVG 了，
只能重画（`mermaid.ts` 的 `watchTheme`），代码块是文本，所以能省掉这次重算。
`!important` 是必需的：亮色写在元素自己的 `style` 上，没有选择器能盖过它。
亮色**故意留在行内**，这样即使样式表没加载（把标记复制到别处），块也还是有颜色。

**`highlight.css` 放在 core 是一次有意的例外**：本项目此前的分工是「core 只吐 `data-newmd-*` 属性，
样式在 `packages/ui/src/styles.css`」（front matter、mermaid 都这样）。这里不这么分，是因为
`--shiki-dark` 与读它的那条规则是**同一个机制的两半**，分在两个包里迟早会有一半先发出去，
而缺了规则的暗色文档是「亮色被当成暗色用」且**屏幕上没有任何迹象**。
`math.ts` 自带 KaTeX 样式表是同一个理由。

**已验证的体积代价（用户拍板：保持全量）**：`import()` 生效 —— 1.6 MB 的入口 chunk 里
**Shiki 出现 0 次**，Shiki 自己在 `index-P_WAeC7R.js`（211 KB），文档里没有围栏就一行都不加载。
但全量语言包带来 **309 个按需加载的语法 chunk**：`apps/desktop` 产物从 **5.2 MB → 16.2 MB**
（11 MB 是语法）。启动与内存不受影响，只拉围栏实际点名的那个语言。
要收窄就改用 `shiki/core` + 显式导入语言表（`shiki/bundle/web` **不够**：实测缺 `rust` / `go` /
`diff` / `toml` / `zig`，只适合网页，不适合文档编辑器）。

**未知语言是一种值，不是异常**：Shiki 对没有语法的围栏**抛异常**
（``Language `x` is not included in this bundle``），而 README 里 ` ```output ` / ` ```text `
是日常写法。`tokenize` 把失败 `catch` 成 `null` —— 那是「按纯文本画」，不是「文档打不开」。

**已知未覆盖**：高亮不参与导出（M6 的一半）；`Decoration.inline` 不做 `mark`（代码块 `marks: ""`），
所以是画上去的，不进文档；主题切换只有 CSS 一条路径，**没有测试能覆盖**（jsdom 不解析 `var()`），
测试只能断言 `highlight.css` 里那条规则存在（见 §3.10 最后一条）。

### 3.6 v1.0 第 5 片：`[TOC]` 目录（`190d1cc` + `5e35a48`）

设计全文在 **`docs/adr/0002-toc-directive.md`**（已接受）—— 读它比读这张表快。
两个提交分工：`190d1cc` 是**节点类型**（字节那一半），`5e35a48` 是**渲染**（块那一半）。

**动手前探到的一条改变了问题形状的事实**：`[TOC]` 今天不是「还没做的功能」，**它就是一个往返 bug**。

```
roundTrip("[TOC]\n")   === "\\[TOC]\n"
roundTrip("> [TOC]\n") === "> \\[TOC]\n"
```

根因在 `mdast-util-to-markdown/lib/unsafe.js` 的
`{character: '[', inConstruct: 'phrasing', notInConstruct: fullPhrasingSpans}` —— 正文里**每一个**
`[` 都被转义，`tests/roundtrip.test.ts` 一直没抓到只是因为语料里没有一份触发它的文件。
由此的硬结论：**写回必须有一个自己的 stringify handler 直接吐出 `[TOC]`**（绕开 `safe()`），
而 handler 得挂在 mdast 节点类型上 → `[TOC]` **必须是真节点**。这构成 §2 约束 2 说的「新语法」，
所以补了 `tests/golden/toc.md` 并在 `EXERCISES` 登记 `["toc"]`。

| 落点                                                             | 内容                                                                                                                                                                                                                                                       |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `core/src/editor/toc.ts`                                         | `tocMarkerText` / `tocMarker` / `remarkToc` / `tocHandlers`。节点是 `{type:"toc", value:"原样拼写"}` —— `[toc]` **不许**被规范化成 `[TOC]`。`remarkToc` 在两处都注册在 `inlineLinkReferences` **之后**，让「作者定义过 `[TOC]:` 就它是链接」由顺序自动裁决 |
| `core/src/editor/toc.ts`（DOM 半边）                             | `TocEntry` / `fillTocList` / `tocEntryTarget`。建元素一次引擎调用都不发，所以留在这个文件（`mermaid.ts` 不在 `wysiwyg.ts` 里是同一个理由）。缩进以 `--newmd-toc-indent` 这个**纯数字**交出去，乘多少是外观                                                 |
| `core/src/editor/toc.css`                                        | 两态机制本身（两条 `display` 规则），由 **`wysiwyg.ts`** 引入而**不是** `toc.ts` —— 归并门槛 `markdown.ts` 也 import `toc.ts`，而往返一行字节都不该依赖样式表                                                                                              |
| `wysiwyg.ts` `headingsIn` / `revealHeadingIn`                    | 从原来内联在 `revealHeading` 里的走法抽出来的**共用标题遍历**。目录条目与跳转目标必须同一套 `(level, text, occurrence)` 算术，否则第二个 `## Same` 会跳到第一个去                                                                                          |
| `wysiwyg.ts` `tocView`                                           | `$view(tocSchema.node, …)`：一次渲两半（`[data-newmd-toc-list]` + `[data-newmd-toc-source]`），`contentDOM` 是 source。**必须显式写 `ignoreMutation`**，见下                                                                                               |
| `wysiwyg.ts` `tocBlock()`                                        | `$prose` + `appendTransaction`：顶层段落内容恰好是标记 → `setNodeMarkup(pos, tocType)`；`toc` 块内容不再是标记 → 退回段落。转换事务带 `setMeta("addToHistory", false)`，撤销链上只留读者自己敲的那一下                                                     |
| `wysiwyg.ts` `tocList()`                                         | 插件级 `view.update`（先比签名），标题变了才重画**所有** `[data-newmd-toc-list]`。签名手法同 §3.5                                                                                                                                                          |
| `wysiwyg.ts` `tocMode()`                                         | `$prose` 的 `props.decorations`：对光标**不在其中**的每个 `toc` 节点打 `data-mode="preview"`                                                                                                                                                               |
| `packages/ui/src/styles.css`                                     | 目录外观 + `--newmd-toc-indent` 的乘数 + `ul:empty { min-height: 1.25em }`                                                                                                                                                                                 |
| `tests/toc.test.ts`（12 条）、`tests/toc-block.test.ts`（20 条） | 前者在 mdast 层；后者全部在 DOM 上（jsdom），用真打字 / 真退格 / 真点按驱动                                                                                                                                                                                |

**为什么一打完就转换，而不是等回车**：回车方案下**粘贴**进来的 `[TOC]` 不会成块，保存时会被序列化成
`\[TOC]` —— 「屏幕上看到什么，文件里就是什么」在那条路径上就破了。`appendTransaction` 不是 Milkdown 的 API，
是 ProseMirror 标准件（`codeHighlight()` 已用过同形态），不越过 ADR-0001 §2.3。

**`ignoreMutation` 是硬要求（实测，不是猜的）**：NodeView 有 `contentDOM` 时默认 `ignoreMutation` 是 `false`，
ProseMirror 于是把 contentDOM 之外的**任何**变更当成「整个节点变了」，标脏后重建 —— 症状是文档里
**任何一处**敲键，块都会被换成一个新元素（块里没变，元素却换了）。`tocView` 的写法是
`(mutation) => !source.contains(mutation.target)`，`tests/toc-block.test.ts` 用**元素同一性**把它钉住了
（断言重画后 `[data-newmd-toc-list]` 还是同一个元素）。
⚠️ 这条曾经**活过**一轮变异测试（改成 `() => false` 时**当时的 12 条全绿**）—— 别因为「改了也不红」就删掉它，
它只是需要一条问 DOM 同一性的断言才看得见。

**为什么两态是 decoration，不是 NodeView 的状态机**：`props.decorations` 每次状态变化都重算
（**含纯选区事务**），而 NodeView 的 `update` **只在这个节点自己变时**被调用 —— 光标移进移出不算，
这个切换它接不住。副产品：两态在 jsdom 里可测（断言 `data-mode` 属性），不必依赖布局。

**缺省是源码态**：`data-mode` 缺失 = 显示那 5 个字符。这是个**安全的默认值** —— decoration 万一丢了，
读者看到的是文件本身，而不是一份「由可能已经变过的文档画出来」的目录。

**空目录的可用性陷阱**：文档没有标题时列表是空的，而 `display:none` 的块高为 0，
光标离开后**点不回去**（而「读完条目后光标离开」正是常态）。解法在 `packages/ui/src/styles.css`：
`[data-newmd-toc-list] ul:empty { min-height: 1.25em }`。

**这一片没有新文案**（块上的字全是读者自己的），所以不涉及双 locale。
条目是 `<button type="button">` 而**不是** `<a href="#…">` —— Markdown 标题没有 id，
凭空造一套 id 就是第二个身份系统还得扛往返（ADR-0002 §2.6）；导出 HTML 需要的真锚点留给 M6。

**已知未覆盖**：`display:none` 藏掉的那一半是否真的不干扰读 DOM，**jsdom 测不到**（它不跑层叠也不布局），
要在真浏览器手测一次；`[TOC]` **在列表项 / 引用块里仍会被转义成 `\[TOC]`**（§2.3 范围之外的原库行为，
见 ADR-0002 §3）。

### 3.7 v1.0 第 6 片：重命名时的引用重写（ADR-0003）

设计全在 `docs/adr/0003-rename-reference-rewrite.md`，这里只记**落地与踩到的**。

**六条提交**：`bb51e9b` 定案 → `52198e5` 相对路径写法 → `4ff3af9` 单文档重写 →
`12738ae` 落到每个文档 → `b7d3bbe` 编排顺序 → `ed5f6b9` 树上的入口。

**引擎的核心一步是「算绝对值再重新拼」**：拿**文档移动前**的目录（由 `pathAfterMove(documentPath, to, from)`
反解）把相对目标解成绝对路径，过一遍 `(from, to)`，再相对**新**目录拼回去。两个方向
（文档自己动了 / 文档没动但指向的东西动了）都是这三步。`pathAfterMove` 落在
`platform/path.ts`，是纯算术，**不是适配器方法** —— 加一个适配器方法要同步 browser + tauri + 7 个 fake。

**定点拼接，不走 parse → stringify**：往返会把读者没碰过的格式一起改掉（强制 `-` 列表符、
引用式链接展平）。改成对 `parse()` 的原始树**逐节点量出 span 再 splice**，没碰的字节一个不差。

**三个反直觉处，都写进了测试**：

- **围栏代码块里的链接形状文本**：正则扫全文会改到它，所以必须走树（`code` 节点的 span 包含那些字）。
- **mdast 的 `url` 已经解码了反斜杠转义**（`./a\(b\).md` → `./a(b).md`），**但保留百分号编码**。
  回写时要按作者原来的拼法还原，所以每种拼法（原样 / 转义 / 各自加尖括号）都试一遍。
- **`unrewritten` 不是「没找到」而是「找到了但改不了」**：跨盘符时没有合法相对路径，
  计数并留着原样，比写一个指向虚空的路径诚实。

**编排的顺序是设计本身**，每条都由一个失败模式逼出来（`renameEntry` 的注释里也写着）：
标签先动（自动保存按标签的 `path` 写、Rust 侧 `ensure_parent` 会 `create_dir_all`，
标签留在旧路径就等于**800ms 后把旧文件原地写回来**）→ 磁盘再动（**失败要回滚标签**，
否则标签指着不存在的路径，下一次自动保存把文件写回来）→ 树再动（它的重列必须看见已经
移动过的磁盘）→ 最后重写引用（被改名那篇文档要从**新**目录读，那是它自己链接的解析基准）。

**UI 半边**：双击行进改名态（单击在树里已经有主了：打开 / 折叠），失焦等同 Esc。
判定名字用**重新列一遍文件夹**而不是树里的缓存 —— 缓存里没有刚建的文件，拿它判就是
把已占用的名字交给文件系统，而 POSIX 的 `rename(2)` 会**直接覆盖**。
`checkRename` 是纯函数（`core/src/rename.ts`），所以大小写不敏感这条只在它身上测一次：
`a.md` → `A.md` 按**路径**排除自己，不能判成撞名。

**扫描收窄成只读 Markdown**（ADR-0003 §2.9 记了这条修正）：别的文件里的相对路径在这个
编辑器里根本不会显示成链接。跳过的是**读取**不是**遍历**，目录照常往下走。

**没有新语法 → 没有 golden 语料**（§2 约束 2 的分界）：这一片不碰序列化器，往返语料不动。

### 3.8 v1.0 第 7 片：多光标（ADR-0004）

设计全在 `docs/adr/0004-multi-cursor-scope.md`，这里只记**落地与踩到的**。

**这一片的形状和之前六片都不一样：它大半是在修一个「以为已经有的东西」。** HANDOFF §4 原先写着
「源码模式多光标由 CodeMirror 自带」，而它其实要显式打开一个 facet —— 于是三个手势全都接好了、
又全都不能用，而整整一个项目周期没人测过它们（因为「自带」的东西不需要测）。

**红测试在哪、为什么只有四条。** `packages/core/tests/multi-cursor.test.ts`。四个手势里两个是鼠标
手势，jsdom 没有布局也没有 `caretPositionFromPoint`，驱动不了坐标。所以驱动的是**它们留下的东西**
（一个带多个范围的 transaction）与**应用给的答案**（`clickAddsSelectionRange` 那一个函数读回来调）：

| 手势           | 怎么测                                                                      |
| -------------- | --------------------------------------------------------------------------- |
| Alt 拖拽       | 直接派发它落下时那个「一行一个 range」的 transaction                        |
| Alt 点击       | 读回 facet，问 `{altKey:true}` / `{altKey:false}` / `{ctrlKey:true}`        |
| `Mod-d`        | 在 `contentDOM` 上**真派发 keydown**，走 `codemirror.ts` 注册的键位         |
| 打字落在每一处 | `handle.insertImage(...)` —— 它是 handle 上唯一走 `replaceSelection` 的调用 |

**jsdom 测不到的三件事（手测清单）**：Alt+点击、Alt 拖拽、以及 `crosshairCursor()` 那个十字提示。
最后一条尤其值得记：**删掉 `crosshairCursor()`，450 条测试一条都不会红** —— 纯视觉的东西在 jsdom 里
就是不可见的，别指望测试兜住它。

**还有一件本机跑不了的事**：三个手势在 Mac 上读的是同一个修饰键（Alt = Option），三个组件的默认值
都**不随平台变**，所以逻辑上一致 —— 但**没有真机跑过**。哪天有 Mac 就先试这三个手势。

**测试里第一次出现引擎符号**（`EditorSelection` / `EditorView`），之前 core 的测试一条都没有直接
import 过 `@codemirror/*`。理由是 `MarkdownEditorHandle` 故意比两个引擎都窄（ADR-0001 §2.3），
要读回选区，剩下的路只有 `EditorView.findFromDOM(host)`。**给 handle 加一个方法好让测试能看进去**
是另一条路，代价是把同一个口子开给所有调用方。约束管的是 `src/editor/`，测试文件不在其中。

**没有新文案。** 这两个手势**故意不进**快捷键设置面板：`HotkeyActionId` 是应用级动作的表，写进去
就等于要求 WYSIWYG 也认这个绑定，而 WYSIWYG 没有这个能力 —— 半个矩阵会撒谎的设置项比没有更糟。
所以双 locale 约束（§2 约束 4）在这一片不适用。

**顺带活过来的两个命令**：`defaultKeymap` 里的 `Mod-Alt-↑` / `Mod-Alt-↓`（`addCursorAbove/Below`）
在同一个 facet 之下，之前按下去同样没反应。

### 3.9 M6 的规划（`/grill-with-docs` → ADR-0005）

**没有代码**，只有决定。十一问全记在 `docs/adr/0005-export-and-experience.md`，这里只记**规划期间探到
的、会改变做法的事实**（这些是本次现场核实的，不是回忆）：

- **i18n 早就做完了**（M4 的 `zh-CN` / `en-US` + key 同构守卫），M6 那一项名存实亡 —— 已从交付物里划掉。
- **拼写检查只剩一个开关**：`setSpellcheck` 从 handle 一路通到两个引擎的 `contentDOM.spellcheck`，
  **一个调用方都没有**。
- **E2E 从未执行过**：ADR §4 给每个里程碑尾巴都挂着它，而仓里没有 `*.spec.ts`、没有 playwright，
  M1–M5 照样全标 ✅。已从门槛里移出（见 §5.1）。
- **core 的 barrel 够不到 remark 链**：`editor/index.ts` 故意只导出一个工厂 + 一个契约，所以
  `packages/export` 拿不到 `parse` / `parseTransformed` / toc 节点 / 三个渲染器 —— 而它们没有一个是
  引擎形状的。**切片 ② 已开 `@newmd/core/document` 这道窄门**（§3.12）。
- **仓里没有任何正文排版样式**：`--editor-font-size` / `--editor-line-height` / `--font-editor` /
  `--editor-max-width` 四个设置项**只有 CodeMirror 在用**（`codemirror.ts:66-77`），WYSIWYG 一个都没接。
  「屏幕上什么样导出就什么样」此前**无内容可依**。**切片 ① 已补上（§3.11）。**
- **ADR §2.7 里 DOCX 那一行的输入与另外三行不同**（说的是 ProseMirror 节点映射，而 ProseMirror doc 只
  在活着的 WYSIWYG 里存在）—— 已统一成 mdast。
- **实测数字**：KaTeX 字体目录 1.2MB 里三份格式重复，**woff2 子集只有 20 个文件 296KB**；
  `highlight()` 已经往每个 token 写内联 `color`，所以导出物为代码块**不需要带任何 CSS**，只差
  `highlight.css` 那一行。
- **`docx` 与任何 zip 库都不在依赖树里**，M6 要新增两个依赖。

### 3.10 可复用手法（下一片多半还要用）

- **双引擎共用一个行为** → 在 `options.parent` 上挂 capture 监听（§3.2）。测试时注意：
  **`dragover` 要派发在 host 上**（ProseMirror 的 `editHandlers.dragover` 无条件 `preventDefault`，
  派发在 editable 上会「假绿」），**`drop` 派发在 editable 上**（这才证明监听能听到冒泡上来的事件）。
- **外部命令要碰到 EditorPane 私有的 surface** → 走 `useUi` 的 `{ ..., seq }` 请求 + EditorPane 里
  一个订阅 `useEffect`（`reveal`、`imageInsert` 都是这个路子）。
- **平台能力扩三端 + 7 个 fake**（§2 约束 6）。
- **给一个节点挂 NodeView** → Milkdown 的 `$view`（`@milkdown/utils`）注册在 `.use(...)` 里，
  然后 `.use(那个 view)`。三个坑，全部实测过：
  1. **节点 spec 上写 `view:` 是死代码** —— ProseMirror 只认 editor view 的 `nodeViews` prop
     （`NodeViewDesc.create` 里读的是 `view.nodeViews[node.type.name]`）。写得再对也不会被调用，
     而且不报错、不类型报错。
  2. **必须传 `$nodeSchema(...).node`，不能传 `$nodeSchema(...)` 本身**。后者返回的是
     `[schemaCtx, $Node]` 数组，`.id` 是**构造时就拷过来的**，而 `$Node` 要等自己的 plugin 跑完
     才知道 id —— 于是 `$view` 把 node view 登记在 `undefined` 这个 key 下，
     `nodeViews["yaml"]` 永远查不到。**症状极具迷惑性：不报错，节点照常渲染，只是走的 `toDOM`。**
  3. 想确认 node view 到底有没有生效，别信 `contenteditable` 之类的探针：**jsdom 的
     `contentEditable` setter 不写回 attribute**（`el.contentEditable="true"` 之后
     `getAttribute("contenteditable")` 仍是 `null`，实测）。用 `setAttribute` 写、用
     `getAttribute` 读，或者在 node view 工厂里临时打一行 log。
  4. **有 `contentDOM` 就必须自己写 `ignoreMutation`**，默认 `false` = 「contentDOM 之外的
     任何变更都算整个节点变了」，于是文档里别处敲一个键，这个块就被整个重建（§3.6 实测）。
     症状隐蔽：不报错，只是块的元素每敲一下换一个；**要断言元素同一性才看得见**。

  `stopEvent` / `ignoreMutation` / `update` 的取舍见 §3.4 的表格；`update` 返回 `true`
  并且不动 DOM，是「编辑期间光标不被抢走」的关键。

- **「这个节点现在长什么样」取决于光标在哪** → 用插件 `props.decorations` 打一个属性，
  不要用 NodeView 自己的状态。`props.decorations` **每次状态变化都重算（含纯选区事务）**，
  而 NodeView 的 `update` **只在这个节点自己变时**才被调用 —— 光标移进移出根本轮不到它。
  用 decoration 的副产品：状态在 jsdom 里可直接断言（属性在不在），不必依赖布局（§3.6）。

- **异步结果画进 ProseMirror** → 插件 `state` 存 `DecorationSet`，`props.decorations` 读它；
  文档变了先 `previous.map(tr.mapping, tr.doc)`（陈旧但不动光标），结果回来再
  `view.dispatch(tr.setMeta(key, true).setMeta("addToHistory", false))`，`apply` 见 meta 才重建。
  两个坑：**meta 事务不改 doc，所以 `changeWatcher` 不会误报编辑**（它比对 `view.state.doc`），
  但也**别忘 `addToHistory: false`**；`view.update` 里要用 `updated.state.doc !== previous.doc`
  挡掉纯选择变化，否则每次移动光标都全文档走一遍。
- **给「异步之后的 DOM」写测试**：`vi.waitFor` 等正向信号；断言「没有东西」时要找一个
  确定性的时钟（这里是**同一文档里另一个能高亮的围栏** —— 全回来才重绘，所以它上色就代表另一个也问完了）。
  另外 **ProseMirror 不监听 `input` 事件**，它靠 MutationObserver；`wysiwyg-input.test.ts` 的
  `await new Promise(r => setTimeout(r, 0))` 不是凑数，是等 flush，照抄。
  **`import.meta.url` 在 jsdom 环境下不是 `file:` URL**，测试里 `readFile` 要用包根相对路径。
- **只存在于 CSS 级联里的半边**（`var()`）：jsdom 不解析自定义属性，写不出行为测试。
  退而求其次断言**文件内容**（规则存在），并在注释里讲清为什么只能做到这一步 ——
  比假装它被覆盖了强。
- **要给一个模块立规矩（「这里不许 import X」）** → 别比对依赖清单，**走 import 图**：从入口出发，
  正则抓说明符（`/(?:from|import)\s*\(?\s*["']([^"']+)["']/g` 能同时捞到静态与动态两种），相对的
  按文件解析、BFS，裸的只收集不解析。清单会漏掉刚加的那一行，import 图不会
  （`packages/core/tests/document-subpath.test.ts`，§3.12）。
- **「没有发生的事」也要断言**：假适配器把每次调用记进数组，然后断言它**是空的**（比如远程图片
  「没有被去取」、未知扩展名「没有被打开」）。这类断言钉的是意图，比断言结果更难得 ——
  结果对了但顺手多读一次文件，只有它看得见（§3.12）。

### 3.11 M6 第 ① 片：正文样式表 `core/src/document.css`（`475c42f`）

**做什么**：新建 `packages/core/src/document.css`，一份**只管文档、不管窗口**的样式表。它挂在一个属性
上 —— **`[data-newmd-document]`** —— WYSIWYG 引擎把它设在自己的可编辑元素上（不是外壳给的宿主）。
里面两半：

1. **新写的正文排版**：`--editor-font-size` / `--editor-line-height` / `--font-editor` /
   `--editor-max-width` 四个设置项终于接到 WYSIWYG 上，加上 h1–h6 / p / ul / ol / li / 引用 / 表格 /
   分割线 / 行内代码 / 围栏块 / 链接 / 图片的规则。字号与缩进一律用 `em`，所以调大字体是整个页面一起
   变大，不是只有段落。
2. **从 `ui/src/styles.css` 搬过来的那一半**：front matter / mermaid / `[TOC]` 三个块的**阅读向**
   规则，原件已删。`ui/src/styles.css` 用 `@import "../../core/src/document.css"` 取回给编辑器用。

**三条要记住的形状**：

- **这一份里不出现 `height: 100%` / `overflow` / `vh`。** 它要给两种东西用：一块视口（编辑器）和
  一页纸（导出的 HTML），而这两者对高度与滚动的答案正好相反。滚动归外壳。
- **导出侧包正文的那个元素必须带 `[data-newmd-document]`**，否则内联进去的规则一条都不生效。
- **它自带 reset**（`box-sizing: border-box` 那一组）：导出物里没有 Tailwind preflight，它不能依赖
  任何别的东西。

**顺带撞出来的一个 bug（不是计划内的）**：WYSIWYG **根本没有滚动容器**。`body` 是 `overflow: hidden`、
外壳也是，CodeMirror 自带 `.cm-scroller`、Milkdown 一个都不带 —— 比窗口高的文档在 WYSIWYG 下够不到
后半段（源码模式没事）。修法是把滚动放在外壳：`EditorPane` 的宿主 div 加 `overflow-y-auto`。
**没在真浏览器里量过**，进手测清单。

**记下来但没做**：GFM 任务列表在 WYSIWYG 里**没有勾选框**（preset 只有 `checked` 属性、没有 view）。
CSS 能画一个，但那会是一个点不动的框，与 ADR-0004 §2.5 同一条理由没画。见 ADR-0005 §3 与 §5 第 6 条。

**测试**：core `tests/document-styles.test.ts`（7 条）+ ui `tests/document-styles.test.ts`（2 条）。
jsdom 不跑层叠，所以这一片的可测部分是这样切的：

- **能行为断言的是「规则圈住了该圈的 DOM」** —— 挂一个含全部块类型的文档，断言 `[data-newmd-document]`
  就是那个 `contenteditable`，且它底下真能找到 h1–h6 / table / img / 三个搬过来的块。这一条比文件断言
  值钱：作用域挂错位置时，屏幕上是一条规则都不生效、而且**不报错**。
- **只能断言文件内容的是「规则存在」** —— 照抄 `highlight.test.ts` / `toc-block.test.ts` 的先例。
- ui 那两条钉的是「谁拥有这些规则」：`@import` 在不在（掉了编辑器就没样式，且没有测试会红）、
  搬走的四组选择器有没有留在 ui（留着就会两边慢慢分叉，而 ui 那份是编辑器看得见的）。

**验过 `@import` 真能穿过去**：Tailwind v4 + Vite 处理 CSS `@import` 是这一片唯一的机械风险（core 的
CSS 文件在另一个包里）。`pnpm build` 之后在 `apps/desktop/dist/assets/index-*.css` 里数到 54 处
`data-newmd-document`，搬过来的三块也都在 —— 不是推断，是数出来的。

### 3.12 M6 第 ② 片：`packages/export` + `@newmd/core/document` + MD→HTML 序列化器（`08cbcb4` `240fd92` `cfbd7f6`）

**做什么**：新包 `packages/export`，把一串 Markdown 变成**一个自包含的 HTML 文件**。三小片：

- **②.1**（`08cbcb4`）—— 包起壳、core 开 `@newmd/core/document` 这道窄门、`renderDocumentHtml` 写出
  正文结构（标题带位置 id、`[TOC]` 展开、表格对齐、脚注、front matter 面板、Shiki 上色的围栏块），
  四份 CSS 内联成 `<style>`，**调色板从 ui 搬进 `core/src/theme.css`**（导出不能依赖 `packages/ui` ——
  为了一个十六进制色去 import 一个 React 组件包，就是把导出变回「应用的一次构建」）。
- **②.2**（`240fd92`）—— 两个要带资源的渲染器跑起来。KaTeX：`?raw` 读样式表（`?inline` 会被 Vite 把
  `url()` 改写成构建产物引用，而读这份页面的机器上没有那个构建），20 个 woff2 用**显式 import** 收
  （`import.meta.glob` 进不去 `node_modules`，实测 0 条），`core/src/document/katex-assets.ts` 把
  60 处 `url(fonts/…)` 换成 data URI。Mermaid：从 `editor/mermaid.ts` 抽出 `renderMermaid(source, dark)`，
  **编辑器与导出共用**，导出侧写编辑器写的同一个 `data-rendered`。
- **②.3**（`cfbd7f6`）—— 图片读字节写进页面（`src/images.ts`），新增 `docPath` 选项与四种失败理由。

**六条要记住的形状**：

1. **`packages/export` 的依赖恰好两个**：`@newmd/core` 的公共 barrel 与 `@newmd/core/document`。
   三个渲染器全走这道门，导出侧一个都不自己 import。**这道门有一条守卫测试**：
   `packages/core/tests/document-subpath.test.ts` 走 **import 图**（相对说明符 BFS，连动态 `import()`
   也跟），因为门被拆掉的方式就是一次次「顺手再 re-export 一个东西」。
2. **两处挂点缺一不可**：`data-theme` 在 `<html>` 上（`theme.css` / `highlight.css` 读它），正文元素带
   `[data-newmd-document]`（§3.11 那个属性）。少任何一个，内联进去的规则**一条都不生效且不报错** ——
   这是「导出物没样式」最可能的两种死法。
3. **`page.css` 是导出独有的一段**（纸张、页边、打印规则），所以它留在 `packages/export` 而不是 core；
   内联顺序是 `themeCss / pageCss / documentCss / highlightCss / lookCss`，公式出现过才追加 KaTeX。
4. **公式按需有两个方向**：导出物不白带 395KB，应用入口分块也不白背它 —— `katexStylesheet()` 走
   `import()` 而不是 re-export。
5. **两份东西故意不画**：`definition`（链接定义是绑定不是内容）与**裸 `html`**（让文档把标记写进一个
   别人从桌面打开的文件里，是转义问题反过来）。**这不是「所见即所得」的破例**：这份一致性指的是文档
   **语义**由同一套渲染器画出来，不是编辑器里每个装饰都得跟着走。已记进 ADR-0005 §3。
6. **图片四种理由 + `docPath`**：`remote`（URL 一律**不去取**）、`unresolved`（没保存过的文档没有目录
   可相对）、`unreadable`（路径解析出来了、读失败）、`unknown-type`（data URI 必须带媒体类型，而
   `application/octet-stream` 是个什么都画不出来的标签，所以类型在开文件**之前**由扩展名定下）。四种
   都**保留作者原来的路径**并进 `report.images`，不猜也不留白（ADR-0003 §2.7 同一条原则）。`docPath`
   形状照抄 `ImageTarget`；字节走平台适配器 `readBinaryFile`，导出包不碰文件系统、不 import Tauri。

**这一片新撞出来的形状**：**`packages/export` 不能解析 `mermaid` / `katex`**（pnpm 严格 node_modules）——
这不是障碍，正是 §2.4 那条「依赖只有两个」在类型检查阶段就替你执行的证据。探针因此挪回
`packages/core` 里跑。

**测试**：export `tests/html.test.ts`（26 条，全在一个文件里）。jsdom 够不到的地方是这样切的：

- **能行为断言的是结构**：位置 id、`[TOC]` 的 `href` 与缩进变量、表格对齐、脚注、front matter 面板、
  Shiki token 的颜色、图片 base64 **解码后逐字节比对**。
- **只能断言文件内容的是样式**：stylesheets 被内联、`[data-newmd-document]` 在正文上、KaTeX 的
  `.katex-mathml` 那条 `clip-path:inset(50%)` 在（KaTeX 每个公式发两遍，少了它公式印两遍）。
- **只能钉失败那一支的是 Mermaid**：jsdom 里 Mermaid 起不来（要 `getBBox`，jsdom 没有布局），所以自动化
  只能断言「画不出来就保留源码并标错」，画成功进手测清单。
- **「不去做」也要断言**：远程图片与未知扩展名的用例断言 `asked`（假平台记下的读取请求）为空 ——
  这条比断言结果更有价值，它钉的是「没有发生的事」。

**记下来但没做**：跨文档相对链接在导出物里仍是相对路径（ADR-0005 §5 第 4 条）；任务列表勾选框仍是
§3.11 那个缺口。

### 3.13 M6 第 ③ 片：HTML 导出的通路（`b3b3c7f`）

**做什么**：让 ② 写好的 `renderDocumentHtml` 变成读者按得到的东西 —— `handleExportHtml`、
工具栏一个新下拉、`Mod+Shift+E`、保存对话框、写盘。

**五条要记住的形状**：

1. **编排住 `packages/ui/src/actions.ts`，于是多了一条依赖边：ui → `@newmd/export`**（ui 的第一个）。
   这一条决定了另外两条路都走不通：编排不能住 `packages/export`（那要够到几个 store，而 core 不能依赖
   export），也不该在组件里现写（`actions.ts` 开头那句「每个用户命令都从这里走」就是为了不让忙闲光标、
   失败提示、脏状态守卫各写一遍）。
2. **动作里的顺序就是读者经历的顺序**：读文档 → 问路径 → 生成 → 写盘。**读在对话框之前**，与
   `persistDoc` 取正文同一个理由：原生对话框弹着的时候切了标签页或改了几个字，不该改到已经在路上的
   那一份。
3. **默认名换扩展名不换主名**：`/notes/todo.md` 提议 `todo.html`。用 `platform.pathExtension` 切，
   不自己找最后一个点（路径逻辑一律走适配器）。
4. **图片没带全 = `info` 而不是 `success`，并把张数说出来**。两种情况下文件都写成了，所以一句「已导出」
   会让读者没法知道手里的不是全文。张数走 `{{count}}` 参数，不拼进句子（两种语言的语序不一样）。
5. **`Mod+Shift+E`，且 `firesInEditable: true`**：没有人带着这个键来，选的是「记得住」不是「眼熟」——
   E 是 export，Shift 是因为光秃秃的 `Mod+E` 归平台已有用途。`firesInEditable` 与保存同理：读者在正文
   里打字时想导出，不该先点开外面。**下拉今天只有一行**（HTML），这是对的：§2.14 定了下拉，而四个后端
   里三个还没落地，**一行点了没反应的菜单比一行菜单更糟**（ADR-0004 §2.5 同一条理由）。④⑤⑥ 落地时是
   往 `formats` 数组里加行，不是改组件。

**顺带修好一个真缺陷（不是计划内的）**：`pick_file` / `pick_save_path` 在 Rust 侧给**每个**筛选器都
写死 `"Markdown"`，而 `tauri.ts` 把 `FileFilter.name` 扔掉了 —— 也就是说那是应用用 `t(...)` 要来的、
读者会看见的文案，却没有人读它。表现：插图时对话框说「打开 Markdown 文件」，导出时说「保存 Markdown
文件」。修法是两头都接上（`filter_name` 参数 + `add_filter`；没有筛选器的调用方拿的兜底词也走 `t`）。
**这一类自动化一条都测不到**（假适配器只看得见「应用交给了平台什么」），所以进手测清单 —— 写进
ADR-0005 §3。

**`/// <reference path="./css.d.ts" />`（core 与 export 的 `src/index.ts` 各一行）**：工作区包发的是
TypeScript，消费者在自己的 program 里连它一起类型检查，于是 `page.css?inline` 要在 ui 的 program 里
能解析。**环境声明不会自己跟着 `import` 走** —— 这一行才是让形状随包旅行的那一步，它省掉了 ui 手抄
第三份 `css.d.ts`。（另一种解法是在 ui 的 tsconfig 里 include 到 export 的源码，那是把包的边界写进
构建配置，更差。）

**测试**：ui `tests/export-html.test.tsx`（8 条，新文件）。这一片的可测部分这样切：

- **能行为断言的是「应用交给平台什么、写下去什么」**：假平台记下 `asked`（默认名 `todo.html`、扩展名
  `html`/`htm`）与 `written`（路径 + 内容）。断言内容时把页面 `DOMParser` 回来，断 `data-theme`、
  `[data-newmd-document]`、正文文字、`<style>` 里真有那组规则。
- **「没有发生的事」也要断言**：取消对话框 → 一个字节都不写、**一条 toast 都没有**；写盘失败 → 报错而
  不是报成功。
- **两条入口各一条用例**：`Ctrl+Shift+E`（挂 `useHotkeys()`）与工具栏下拉点两下
  （`getByRole("button", {name: t("titleBar.export")})` → `findByRole("menuitem", …)`）。
- **`packages/ui/vitest.config.ts` 打开了 `css: true`**：它的桩件对样式导入回**空串**，而导出物九成是
  样式表 —— 不开的话「把页面读回来断言样式」那条测试什么都没证（这一片第一次跑就是这么红的）。

**记下来但没做**：其他三个后端（PDF / Markdown+zip / DOCX）与下拉里对应的三行；导出通路里的 E2E。

### 3.14 M6 第 ④ 片：PDF（`30dab97`）

**做什么**：`packages/export/src/print.ts` 的 `printHtml(html)` —— 把页面塞进一个隐藏帧，等它加载
完，对帧的 window 调 `print()`，弹系统对话框。零新 Rust 命令、零新依赖、没有第二个渲染器。应用侧
`handleExportPdf` 复用 ③ 的通路（同一个下拉、同一个 `report`），只多一条：**不弹保存对话框、不写盘**。

**五条要记住的形状**：

1. **帧是零尺寸，不是隐藏**。`display: none` 与 `visibility: hidden` 都打出空白页，而且不报错 ——
   症状是「点了打印出来白纸」。所以是 `position: fixed` + 宽高 0 + 无边框：有布局、不占版面。
2. **等 `load` 再打**。`srcdoc` 的 `load` 在子资源也加载完之后才来；不等的话一张还在路上的图会打成
   一个洞。
3. **打完拆帧，失败也拆**；失败**往外抛**，不在这里吞 —— 这个模块没有 toast，静悄悄失败的打印与
   成功的打印在读者眼里没有区别（`report` 会把它变成报错提示）。
4. **纸张写在 `page.css`**：`@page`（A4 + 页边）+ `@media print`（撤掉正文的屏幕边距、标题跟着它
   引出的那一节走、代码块/引用/图片/表格行不被切开；表格本身允许断页）。这些规则**同时留在保存下来
   的 HTML 里** —— 一份页面两个去处，正是 §2.9 的「一份 HTML 两用」。
5. **成功不提示**：打印对话框在「打了一份」与「什么都没打」两种情况下返回值一样，报成功就是编造。
   `Mod+Shift+P` 与 `Mod+Shift+E` 差一个字母；下拉从一行变两行。

**两个入口共用 `actions.ts` 的 `exportPage`**：HTML 与 PDF 因此不可能长出两份不一样的页面（那种差别
读者要打印出来比着看才发现）。这是这一片唯一的重构，发生在测试全绿之后。

**测试**：export `tests/print.test.ts`（5 条）+ `tests/html.test.ts` 新增 1 条（页面盒子）+ ui
`tests/export-pdf.test.tsx`（5 条）。

- **export 侧钉的是接缝**：`srcdoc` 就是那份页面、打印时帧是挂着的（`isConnected`）、打完帧消失、
  打印抛错时帧也消失且错误往外抛、帧零尺寸且 `aria-hidden`。**jsdom 连 `srcdoc` 都不渲染**（帧里
  永远是空文档），所以断言的是浏览器会读的属性，不是解析后的内容。
- **`html.test.ts` 那条只能断文件内容**：`@page` / `@media print` 只对分页器存在，jsdom 既不分页
  也不跑层叠。
- **ui 侧钉的是「没有发生的事」**：PDF 路径不调 `pickSavePath`、不调 `writeTextFile`（队列为空），
  打印失败变成带 `t("actions.exportPdf")` 的错误 toast。测试在帧**插入的那一刻**用
  `MutationObserver` 接住它并把 `print` 换成记录器 —— 帧已经在打印了再换就晚了。
- **进手测清单的**：A4 分页在中文段落上的样子、系统字体栈、读者在对话框里选「Microsoft Print to PDF」。

**记下来但没做**：Markdown+zip（⑤）与 DOCX（⑥）两个后端和下拉里对应的两行；PDF 里跨文档链接仍
按原样打印。

### 3.15 M6 第 ⑤ 片：Markdown + zip（`3ffac01`）

**做什么**：`packages/export/src/markdown.ts` 的 `renderDocumentMarkdown(markdown, { fileName, docPath })`
—— 文档原样进压缩包，图片按**文档写的相对路径**放进去，返回 `{ bytes, report }`。应用侧
`handleExportMarkdown` 走 `writeBinaryFile`，四条后端里唯一写字节的一条。新依赖 `fflate`。

**五条要记住的形状**：

1. **这一条不是渲染**。`.md` 逐字节原样进入压缩包，正文一个字都不改写。图片存放的路径就是文档
   写的那个（`./assets/x.png` → `assets/x.png`），所以解压后打开文档就找得到图。
2. **同一张图只存一份**：先按 URL 去重（`Set`），再按解析后的路径去重（`./a.png` 与 `a.png`）。
3. **四种不带进去的理由**：`remote`（URL 不取）、`unresolved`（没保存过的文档）、`unreadable`
   （读失败）、**`outside`**（图片在文档目录之上，zip 条目只能写成 `../…`，会跳出解压目录）。
   `outside` 是这条后端独有的；文档不改，报告里说。
4. **`isInlineSource` / `isElsewhereSource` 从 `images.ts` 导出**：两条后端对「这是图片本身还是
   一个地点」用同一个答案，别各写一份正则。
5. **`fflate` 是 §2.11 预告的那个依赖**，自己没有依赖。`packages/export` 因此是「两道门 + 一个
   库」；ADR §2.4 的补记之二写明了「两个」指的是门，不是 package.json 的行数。

**测试**：export `tests/markdown.test.ts`（8 条，用 `fflate` 自己的 `unzipSync` 把产物解回来断言
条目）+ ui `tests/export-markdown.test.tsx`（7 条）。

- **export 侧断言的是压缩包的布局**：文档字节、图片条目与字节、两次引用只一个条目、四种理由各自
  不进包、data URI 既不进包也不进报告。
- **ui 侧停在平台接缝**：对话框默认名 `todo.zip` 与扩展名、**字节**（不是文本）写到读者选的路径、
  两种 toast、快捷键与菜单行。它只检查 zip 的四字节签名，**不 import `fflate`** —— pnpm 严格模式
  再一次替我们把边界划清了：压缩包的布局是 export 的测试，ui 不该学会这个格式。
- **测不到的不测**：解压后的 Markdown 会不会被某个渲染器画对，归往返门禁与手测清单。

**记下来但没做**：DOCX（⑥）与下拉里对应的那一行；文档目录之上的图片仍不被带走（ADR §3）。

### 3.16 M6 第 ⑥ 片：DOCX（`8a3a9d2`）

**做什么**：`packages/export/src/docx.ts` 的 `renderDocumentDocx(markdown, { title, settings,
docPath })` —— mdast → OOXML，四条后端里唯一产出「文件格式」而不是「页面」的一条。应用侧
`handleExportDocx` 走同一条通路（保存对话框 + `writeBinaryFile` + toast），`Mod+Shift+D`，下拉第四行。

**六条要记住的形状**：

1. **`ImageRun` 只吃 `png / jpg / gif / bmp`**（docx 9.16，最小测试钉住了）。读得出来但嵌不进去的
   格式（webp/avif/svg…）报 `unsupported`，不是 `unreadable` —— 把磁盘上明明有的文件说成读不到会
   让读者白找。
2. **图片尺寸从文件头读**（PNG/JPEG/GIF/BMP 各自的字节），不走 `<img>`：写文件时没有布局可等。
   超过 A4 正文栏宽（600px@96dpi）按比例缩。
3. **Mermaid 先要 canvas 的 2D 上下文，再加载图片** —— 没有就立刻失败。jsdom 没有 canvas，所以
   自动化只跑得到「保留源码 + 进 `report.diagrams`」那一支；画成功的支路在真 WebView 上手测。
4. **公式是 LaTeX 源码**（行内等宽 run、块级等宽段）；**front matter 是原样等宽块**（不解析 YAML）；
   **`[TOC]` 是缩进的标题列表**（Word 的目录是域，没有锚点可指）；**任务项是 `☑`/`☐` 前缀**。
5. **有序列表的起点保留**：每个非 1 的起点生成一个独立 numbering 定义；`3.` 不会静默变成 `1.`。
6. **`docx` 懒加载**：`await import("docx")` 在函数里，构建产物单独成块（296KB）。只导 HTML 的
   读者不背它 —— 与 §2.6 的 KaTeX 同一条理由。

**报告有两类**：`images`（四种理由）与 `diagrams`（保留源码的 Mermaid）。UI 只把前者计入提示：
后者在文件里还看得见源码，不是「没带进文件」。

**测试**：export `tests/docx.test.ts`（14 条，`fflate` 解包读 `word/document.xml` /
`document.xml.rels` / `footnotes.xml` / `word/media/*`）+ ui `tests/export-docx.test.tsx`（7 条）。

**顺带撞出来的环境坑（记进 §8）**：`pnpm add docx` 之后，所有渲染组件的 ui 测试都死于
「null React dispatcher」。不是 React 的问题，是 Vite 依赖优化器的缓存过期 —— 删掉
`packages/ui/node_modules/.vite` 即好；干净 checkout 不会遇到。

**记下来但没做**：专注/打字机（⑦）、拼写检查开关（⑧）、打包（⑨）；Word 里「打开结构正确」仍要
人眼验收（ADR-0005 两条验收之一）。

### 3.17 M6 第 ⑦ 片：专注模式 / 打字机模式（`c216a03`）

**做什么**：两个模式各在两个引擎上实现（`setFocusMode` / `setTypewriterMode` 进
`MarkdownEditorHandle`），设置项 `focusMode` / `typewriterMode` 进 `AppSettings`，`F8` / `F9` 进
快捷键表，设置面板两个开关。与导出无关，是 ADR-0005 里唯一可以自由挪位置的两片。

**五条要记住的形状**：

1. **专注模式 = decoration + 属性**：源码模式标当前**行**（`cm-focus-line`），WYSIWYG 标**顶层块**
   （`newmd-focus-block`），`data-focus-mode` 放在各自编辑器的根上；`core/src/editor/focus.css`
   按属性变暗。没有 transaction 改文档，撤销栈不动，`onChange` 不触发。
2. **变暗用 `opacity` 而不是颜色**，图片/表格/高亮 span 跟着段落一起暗；行号不暗（读者靠它定位）。
   WYSIWYG 的粒度是顶层块 —— 列表整体保持明亮，更细要在每次按键时给每层祖先做 decoration。
3. **打字机共用一个算式**（`editor/typewriter.ts`）：光标坐标 + 最近的滚动祖先（WYSIWYG 没有自己的
   滚动容器，外壳才是），差值加进 `scrollTop`；**推迟一帧**再量，因为移动光标的 transaction 执行时
   光标还没排版。jsdom 没有布局 → 滚动本身只能手测。
4. **`F8` / `F9` 逼出分发器的一个缺口**：全局快捷键原来只认带 Mod 的和弦，函数键会变成「存得下、
   永远不触发」。现在函数键是唯一可以单独成立的键，`isFunctionKey` 由分发器与改键捕获共用。
5. **设置随引擎一起换**：`surface.ts` 像 `spellcheck` 一样在换引擎时把两个开关带过去；`EditorPane`
   在挂载与设置变化时各推一次。

**测试**：core `tests/focus-mode.test.ts`（7 条，两个引擎各跑一遍 + 快捷键表）+ ui
`tests/focus-typewriter.test.tsx`（4 条：面板开关、F8 / F9 不带 Mod 也能触发）。

**记下来但没做**：滚动行为本身（手测清单）；拼写检查开关（⑧）与打包（⑨）。

### 3.18 M6 第 ⑧ 片：拼写检查开关（`d8d9aa3`）

**做什么**：设置面板加「拼写检查」开关与它下面那句实话（「使用系统词典：英文有效，中文不适用」）。
开关写 `AppSettings.spellcheck`；`EditorPane` 早就在看这个设置，`setSpellcheck` 的引擎实现与契约测试
是 M2 的现成通路 —— 这一片补的是**唯一缺的那一端**。

**三条要记住的形状**：

1. **不是新机制**。`tests/handle-contract.test.ts` 一直在两个引擎上验证「关掉再打开、不重建」；
   这一片只加了设置面板的入口与文案。
2. **那句实话是功能的一部分**，不是免责声明：不建自定义词表是 ADR-0001 §6 未决问题 4 的答案，
   界面必须让读者知道中文文档里这个开关等于没开。
3. **没有快捷键**。这是一个设置，不是命令；把它塞进快捷键表会让 ADR-0004 §2.5 拒掉过的「半个矩阵」
   问题回来。

**测试**：ui `tests/spellcheck-setting.test.tsx`（2 条：开关写入设置、提示语渲染出来）。

**记下来但没做**：打包安装（⑨）—— 也是 M6 的最后一片。

### 3.19 M6 第 ⑨ 片：打包安装（**试跑一次，环境阻塞，未产生提交**）

**做了什么**：`pnpm tauri build`（NSIS + MSI）。前端侧一切正常 —— `beforeBuildCommand` 的
`tsc --noEmit && vite build` 通过（3572 modules），Tauri CLI 也进到了 cargo 的 release 编译。

**在哪停下的**：cargo 的**构建脚本**全部在链接阶段失败，同一个错误反复出现：

```
error: linking with `link.exe` failed: exit code: 1
  = note: link: extra operand '…build_script_build….rcgu.o'
          Try 'link --help' for more information.
```

`link: extra operand` / `Try 'link --help'` 不是 MSVC 链接器说的话 —— 那是 **GNU coreutils 的
`link`**（建硬链接的命令，只收两个操作数）。`where.exe link.exe` 只找到 Git 自带的
`usr\bin\link.exe`；`where.exe cl.exe` 什么也没有；`Program Files (x86)\Microsoft Visual
Studio\2022` 目录存在但是**空的**（C++ 工作负载没装）。

**为什么 `cargo check` 一直是绿的**：它只做类型检查与代码生成，**不链接**，所以从来没碰到
`link.exe`。打包是第一次真正链接，环境缺口这才暴露。

**修法（下一会话第一步）**：

1. 装 **Visual Studio Build Tools**，勾选「使用 C++ 的桌面开发」（MSVC v143 + Windows SDK）。
2. 从 **x64 Native Tools Command Prompt for VS** 里跑，或先执行 `vcvars64.bat` 再跑 —— 两条路都是
   为了让 MSVC 的 `link.exe` 在 PATH 上排在 Git 的 `usr\bin` 前面。
3. 先在 `apps/desktop/src-tauri` 跑 `cargo build --release`，把依赖链走通，再 `pnpm tauri build`。
4. 产出在 `apps/desktop/src-tauri/target/release/bundle/{nsis,msi}/`。

> **2026-12-09 续**：上面四条已执行（`cargo build --release` 与 `pnpm tauri build` 的链接都通过）。
> 环境不再是阻塞，新的卡点见 §3.20。

**不是代码缺陷**：这一片没有改动任何源码，也没有产生提交。⑨ 的验收（干净机器上装、启动、打开文件、
四种导出各走一遍、卸载干净）仍未开始 —— 见 `RELEASE.md` §2 最后一条与 §4。

### 3.20 M6 第 ⑨ 片（续）：环境已修，卡在打包工具下载（**仍未产出安装包**）

**做了什么**（2026-12-09 续跑）：

1. 装了 **Visual Studio Build Tools 2022** 的「使用 C++ 的桌面开发」工作负载（MSVC v143 14.36 +
   Windows SDK）。
2. 在 `vcvars64.bat` 环境里冒烟：`where cl.exe` / `where link.exe` / `where rc.exe` 全部指向 MSVC，
   Git 自带的 GNU `link` 不再抢先。
3. `cargo build --release`（`apps/desktop/src-tauri`）**通过**（3m34s），产出 `newmd.exe`。
4. `pnpm tauri build` 的前端构建（23.68s）、Rust release 编译与链接（2m40s）**全部通过**，
   Tauri 已经走到 bundle 阶段。

**在哪停下的**：bundle 阶段要下载 NSIS 3.11，报了 `failed to bundle project: timeout: global`：

```
Info Verifying NSIS package
 Downloading https://github.com/tauri-apps/binary-releases/releases/download/nsis-3.11/nsis-3.11.zip
failed to bundle project: `timeout: global`
```

- MSI 目标还需要 WiX：
  `https://github.com/wixtoolset/wix3/releases/download/wix3141rtm/wix314-binaries.zip`。
  两个 URL、校验值与缓存目录是从 Tauri CLI **2.12.0** 的二进制和 `tauri-cli-v2.12.0` 源码里核出来的。
- 事后用 `curl` 测两个 URL，NSIS 是 200、WiX 也是 200 —— **GitHub 现在是通的**。那次失败更像
  CLI 下载器的全局超时或瞬时网络问题，不是「网络完全不可用」。
- **不是代码缺陷**：没有改源码，exit 1 来自 bundle 的下载步骤；⑨ 的验收（干净机器安装、启动、
  打开文件、四种导出、卸载）仍未开始。

**下一会话第一步**：在 Native Tools 命令提示符或 `vcvars64.bat` 环境里重跑 `pnpm tauri build`。
若仍超时，不要再和 CLI 的下载器较劲，**预置缓存**再跑：

- 工具缓存根目录：Windows 上是 `%LOCALAPPDATA%\tauri`；若在 `tauri.conf.json` 的 `bundle` 里设
  `useLocalToolsDir: true`，则改到 `target/.tauri`。
- **NSIS**：下载 `nsis-3.11.zip`（SHA1 `EF7FF767E5CBD9EDD22ADD3A32C9B8F4500BB10D`），解压后把顶层
  目录 `nsis-3.11` 重命名为 `%LOCALAPPDATA%\tauri\NSIS`。
- **WiX**：下载 `wix314-binaries.zip`（SHA256
  `6ac824e1642d6f7277d0ed7ea09411a508f6116ba6fae0aa5f2c7daa2ff43d31`），解压到
  `%LOCALAPPDATA%\tauri\WixTools314`。
- 只想先拿 exe：`pnpm tauri build --no-bundle`；只验一种安装包：`--bundles nsis` 或 `--bundles msi`。
- 成功后的产物：`apps/desktop/src-tauri/target/release/bundle/{nsis,msi}/`。

**仍然不是代码**：这一轮同样没有改源码；文档更新之外没有产生提交。

> **2026-12-19 续**：按上面「下一会话第一步」重跑，仍卡在 NSIS 下载；预置缓存后 `pnpm tauri build`
> 通过，NSIS + MSI 都已产出 —— 见 §3.21。

### 3.21 M6 第 ⑨ 片（续）：预置缓存后 `pnpm tauri build` 通过，**NSIS + MSI 安装包已产出**（2026-12-19）

**做了什么**：在 `vcvars64.bat` 环境里重跑 `pnpm tauri build`，仍然在 bundle 阶段下载 NSIS 时
`timeout: global`（前端 38.99s、Rust release 2m51s 都绿）。把三个工具文件预置进
`%LOCALAPPDATA%\tauri` 后再跑同一条命令：**exit 0**，`Finished 2 bundles at:` 后两个包都在
`apps/desktop/src-tauri/target/release/bundle/` 下（`target/` 被 gitignore，安装包不入库）：

| 包                               | 大小                      | SHA-256                                                            |
| -------------------------------- | ------------------------- | ------------------------------------------------------------------ |
| `nsis/NewMD_0.1.0_x64-setup.exe` | 13.22 MiB（13,863,105 B） | `889675AB8EE16A6F08E39BC7BAFA38CA0E1AB291869A9EE711C80DAA70E9627D` |
| `msi/NewMD_0.1.0_x64_en-US.msi`  | 13.76 MiB（14,426,112 B） | `AC7EA99CCAE354840AFD51F98D4FFE427F543E3B79219DCDF25FDD108F403DA4` |

**预置了什么**（都在 `%LOCALAPPDATA%\tauri`，每个文件下载后先和 CLI 2.12.0 二进制里的哈希核对过）：

- **`NSIS\`** ← `nsis-3.11.zip`（SHA1 `EF7FF767E5CBD9EDD22ADD3A32C9B8F4500BB10D`）解压后把顶层
  `nsis-3.11` 重命名为 `NSIS`。
- **`WixTools314\`** ← `wix314-binaries.zip`
  （SHA256 `6ac824e1642d6f7277d0ed7ea09411a508f6116ba6fae0aa5f2c7daa2ff43d31`）的根目录内容。
- **§3.20 漏了第三个下载**：CLI 2.12.0 还要求
  `NSIS\Plugins\x86-unicode\additional\nsis_tauri_utils.dll`（`nsis_tauri_utils-v0.5.3`，SHA1
  `75197FEE3C6A814FE035788D1C34EAD39349B860`）。缺它（或哈希不对）时 bundler 会认为 `NSIS` 目录
  不完整，**删掉整个目录重下 NSIS zip** → 又撞下载超时。补齐它之后整轮不再联网。
- 这次直连 GitHub 的三个 URL 都超时（DNS 给的 github.com 地址连不上）；改用可用的 GitHub 镜像下载，
  再以 CLI 里的官方哈希为准核对（不是信镜像）。缓存只在本机，不进仓库。

**验证**：`pnpm tauri build` 退出码 0；`makensis` 产出 NSIS，`candle` + `light` 产出 MSI。
NSIS 的文件版本是 NewMD 0.1.0；MSI 能由 Windows Installer 打开（`ProductName=NewMD`、
`ProductVersion=0.1.0`、`Template=x64;0`，File 表有 `newmd.exe` 与 `newmd_lib.dll`）。两者都
`NotSigned`（代码签名仍未决策，RELEASE §4）。

**还没做**：真机验收 —— 干净机器上安装、启动、打开文件、四种导出、卸载
（`RELEASE.md` §2 最后一条 / §4；⑨ 还差这一条）。**没有改源码**；本轮仓库里只改文档。

### 3.22 定名：**一页如歌** / **Pagelira**（2026-12-19，`78b6587`）

**决定**：产品名不再用代号 NewMD，定为 **一页如歌**，拉丁名 **Pagelira**；展示规则是**中文优先**：

- 中文界面与 Windows 外壳用「一页如歌」：窗口标题、安装向导、开始菜单、卸载列表、安装包文件名。
- `Pagelira` 用于 `identifier`（`com.pagelira.editor`）、英文界面、仓库 / 包名 / 域名与英文搜索。
- 双语并排只留在品牌位（README 标题「一页如歌 · Pagelira」、ADR 等）。

**改了用户看得到的**：`tauri.conf.json` 的 `productName` / `identifier` / 窗口 `title`，
`apps/desktop/index.html`，`useWindowTitle`（跟着 locale 走：zh-CN → 一页如歌，en-US → Pagelira），
两套 locale 的 `app.name` 与 `app.bootFailed`，README、ADR-0001 的项目名。新增一条 ui 测试：窗口标题
随语言切换（ui 75 → 76 条）。**没改**内部包名 `@newmd/*`、CSS 变量与 `data-newmd-*`、Cargo 包 / 二进制
`newmd`、`newmd.json` —— 用户看不到，一次全改风险大；要改另开一片。

真机测试照 [MANUAL-TEST.md](MANUAL-TEST.md) 走：P0 是 ⑨ 的验收（装、启动、四种导出、卸载），
P1 是 RELEASE §2 的其余手测，P2 是扩展回归；里面有可复制的样张和 FAIL 记录模板。

**中文 productName 的坑**：NSIS 照常出包；MSI 第一次在 `light.exe` 失败（退出码 311）：
`LGHT0311 ... not available in the specified database code page '1252'`。原因是 Tauri 的 WiX 默认
`language: en-US` 用 1252。把 `bundle.windows.wix.language` 设为 `zh-CN`（Tauri 的 languages.json →
langId 2052 / codepage 936）后通过；同时给 `bundle.windows.nsis.languages` 设
`["SimpChinese", "English"]`，中文 Windows 走中文安装向导、其他语言回落英文。MSI 文件名也因此从
`_en-US` 变成 `_zh-CN`。

**代价**：`identifier` 从 `com.newmd.editor` 改为 `com.pagelira.editor`，应用数据目录随之改变，旧设置 /
会话不会继承；旧名安装包要先卸载。还没发布过，现在改最便宜。旧的 `NewMD_*` 安装包已从
`target/release/bundle` 删掉，只留新名的两个。

**定名后重打包**（`pnpm tauri build`，同 §3.21 的 vcvars64 + 工具缓存，exit 0）：

| 包                                  | 大小                      | SHA-256                                                            |
| ----------------------------------- | ------------------------- | ------------------------------------------------------------------ |
| `nsis/一页如歌_0.1.0_x64-setup.exe` | 13.22 MiB（13,867,194 B） | `D5B4B3827173CBC3EED69BB07EA435E3AA1151CF371D4EFDA12F2F0F7F45429E` |
| `msi/一页如歌_0.1.0_x64_zh-CN.msi`  | 13.75 MiB（14,422,016 B） | `B0E69CBF4A537733C57A7EC70B6BE0441F23122CA5CB86C8A07D08B380A8A5C2` |

**验证**：两包都 `NotSigned`；NSIS 的 VersionInfo ProductName / FileDescription = 一页如歌、0.1.0；
MSI 的 Property 表 ProductName=一页如歌、ProductVersion=0.1.0、ProductLanguage=2052、Manufacturer=pagelira，
SummaryInformation 的 CodePage=936 / Template=x64;0，File 表仍是 `newmd.exe` 与 `newmd_lib.dll`；
生成的 NSIS 脚本含 `MUI_LANGUAGE "SimpChinese"` 与 `"English"`。`pnpm test`（core 473 / ui 76 /
export 54）与 `pnpm typecheck` 全绿。**真机验收仍未做**（同 §3.21；`RELEASE.md` §2 最后一条 / §4）。

（**本节的两包是换图标前的**；最终哈希以 §3.23 为准。）

### 3.23 换图标：折页 + Markdown 的 M↓（2026-12-19，`035e0a5`）

**定案**：旧图标是 NewMD 的蓝圆白 M，改名后不合适。选型时否掉了音乐符号（像音乐软件）和单独的
纸页（看不出是 Markdown），最后定 **D · 折页 + M↓**：墨蓝圆角方底、米白折角纸页、深蓝的 **M↓**
（Markdown 的通用记号）；按用户要求**去掉了橙色输入光标**。

- `apps/desktop/src-tauri/app-icon.png` 换成 1024 RGBA 的新图，在 `apps/desktop` 下跑
  `pnpm tauri icon src-tauri/app-icon.png`，重生成了整套 PNG / `icon.ico` / `icon.icns` / Android / iOS 图标。
- `tauri.conf.json` 的 `bundle.windows.nsis` 加了 `installerIcon` / `uninstallerIcon` = `icons/icon.ico`：
  之前 NSIS 的安装 / 卸载程序还用着 Nullsoft 的默认图标（模板里 `INSTALLERICON` 是空的）。
- **两个坑**：① 只换 icons 再 `pnpm tauri build`，cargo 认为 build script 还新鲜，`newmd.exe` 里还是
  旧 icon（`target/release/build/newmd-*/out/resource.lib` 没重生成）；要先
  `cargo clean -p newmd --release` 再 build，才会重嵌。② NSIS 的安装程序图标不会自动跟 app icon，
  得设 `installerIcon`。两次都从新 exe / setup exe 抽过图标，已经是折页 M↓。
- **最终包**（**取代 §3.22 的哈希**；文件名 / 版本 / 签名状态同前）：

| 包                                  | 大小                      | SHA-256                                                            |
| ----------------------------------- | ------------------------- | ------------------------------------------------------------------ |
| `nsis/一页如歌_0.1.0_x64-setup.exe` | 13.26 MiB（13,907,681 B） | `ACEDC2EE95F095C40CFF692ADB6A88C7C016AF45A1496B65AC6908F4F33ADF06` |
| `msi/一页如歌_0.1.0_x64_zh-CN.msi`  | 13.71 MiB（14,381,056 B） | `2FAEFA0043E123B6367BD7A65D5365B15ADCA75CA9321C596742E85B1FFA3217` |

- **验证**：`pnpm test`（core 473 / ui 76 / export 54）与 `pnpm typecheck` 全绿；两包仍 `NotSigned`；
  exe 的 ProductName / FileDescription 仍是「一页如歌」、`CompanyName=pagelira`；MSI ProductName /
  ProductLanguage 2052 / ProductVersion 0.1.0 不变；`target/release/resources/icon.ico` 与
  `icons/icon.ico` 同哈希（`5E50D15F…`）。真机安装验收仍未做。

### 3.24 真机报告后的修复：PDF / DOCX / 英文标题 / 拖文件到图标（2026-12-20，`4a0392a`）

**来源**：用户按 [MANUAL-TEST.md](MANUAL-TEST.md) 在真机上测出的报告（报告在桌面，未入库）加上两个
口头补充：拖 `.md` 到「一页如歌」图标只开软件、不打开文件；英文界面看不到英文名。四件是要改代码的
真问题，一件是样张误导。

1. **PDF 导出点「PDF 文档」没有反应**。根因是 WebView2 不执行 `iframe.contentWindow.print()`
   （顶层 `window.print()` 正常；上游 tauri#13451）。浏览器的 `printHtml` iframe 路径保留；桌面走
   可选 `PlatformAdapter.printHtml` → Rust `print_html`（`commands/print.rs`）：把导出 HTML 在
   `127.0.0.1` 随机端口的一次性 loopback 上发给一个短命的 `print-preview-<ms>` 顶层窗口，页面在
   `load` + fonts ready 后自己 `window.print()`；`afterprint` 去 fetch `/afterprint`，服务线程回
   主线程 `close()` 那个窗口。真机验到 WebView2 的「打印」预览（默认 Microsoft Print to PDF，3 页）；
   点「取消」→ 窗口自动关闭。**两个坑**：① WebView2 子窗口里 `file:` URL 是白屏，最后用 loopback
   server 才成。② 命令必须是 `async fn` —— 同步 command 在主线程 build window 会卡死事件循环
   （窗口已经出来了，页面永远白）。
2. **Word 说 DOCX 内容有问题、要修复**。用 Open XML SDK 的 `OpenXmlValidator` 校出 4 条同一来源的错：
   `w:rFonts` 的 ascii/hAnsi/eastAsia/cs 被写进了默认的 CSS font stack
   `"Segoe UI", "Microsoft YaHei", system-ui, sans-serif`，而 `w:rFonts` 的字体名必须是一个
   ≤31 字符的名字。`wordFontOf` 现在取第一个具体的 family（去引号、跳过泛型关键字），默认只剩
   `Segoe UI`。修后 validator 0 errors；Word 里重开仍归真机验收。
3. **报告里的「有序列表从 3 开始」编号变 4、5、6** —— 这是**样张误导**：两个有序列表只隔空行、
   同用 `.` 定界符，CommonMark 把它们解析为同一个 list（`start=1`、6 个 item），Word 里的 4–6 是对的。
   手册样张第二组改成 `3)`（不同定界符，真的独立 list，start=3）。**但查出一个真 bug**：编号引用
   以前按 `start` 值共用（两个独立 list 都从 1 开始会共享 numId，第 2 个从 3 接着数）；现在每个
   独立 list 有自己的 `ordered-<n>` 参考和 start，嵌套 list 仍沿用父 reference。
4. **英文界面窗口标题仍是「一页如歌」**。`document.title` 在 WebView2 里不会写回原生标题栏；
   `useWindowTitle` 现在也调用可选 `PlatformAdapter.setWindowTitle` → `getCurrentWindow().setTitle`
   （capabilities 加 `core:window:allow-set-title`）。中文=`一页如歌 — <file>`，英文=`Pagelira — <file>`。
   **坑**：`getPlatform()` 在 `bootstrapCore` 注册 adapter 之前（第一次 render/effect）会抛，React
   整个壳会空；用 `isPlatformRegistered()` 守住，并让 effect 依赖 `useUi.ready` 重跑。
5. **拖 `.md` 到桌面图标只开软件、不打开文件**。Windows 把拖入的路径当 argv 传给 exe。加了
   `tauri-plugin-single-instance` 2.5.5：首实例 `startup_files` 命令读 argv 里的 `.md`/`.markdown`
   （必须存在）；第二次启动由插件回调取 args，`emit("open-files", files)` 并 unminimize/show/focus
   主窗口；`PlatformAdapter.takeLaunchFiles / onOpenFiles` 只在 Tauri 实现（可选方法），`App.tsx`
   boot 后 consume 并 subscribe → `handleOpenPath`。

`capabilities/default.json` 新增 `core:window:allow-set-title`（JS 的 setTitle 需要）。新增 Rust 单测
`commands::launch::tests`。测试：**core 473 / export 56（+2）/ ui 77（+1）**，`pnpm typecheck` 与
`cargo test --lib` 全绿。

**真机 smoke（build 出来的 exe，用 UIAutomation 点的）**：`newmd.exe "<file>"` 启动后标题
`一页如歌 — feature-tour.md`；开着时再带第二个文件启动 → 同 PID、标题 `一页如歌 — second-test.md`
（单实例事件）；设置切 English → 原生标题 `Pagelira — second-test.md`，切回中文变回；导出 → PDF
→ 出现「一页如歌 — 打印」窗口 + WebView2 3 页预览（默认 Microsoft Print to PDF），取消后窗口自动
关闭；Word 的报错源由 SDK validator 定位并归零。

**最终包**（**已被 §3.25 的包取代**；文件名 / 版本 / 签名同前）：

| 包                                  | 大小                      | SHA-256                                                            |
| ----------------------------------- | ------------------------- | ------------------------------------------------------------------ |
| `nsis/一页如歌_0.1.0_x64-setup.exe` | 13.30 MiB（13,948,365 B） | `7514D123720B1EC72057734F6D186C68013BD7B5D89E4AC19EFC8433F4AEFB8A` |
| `msi/一页如歌_0.1.0_x64_zh-CN.msi`  | 13.82 MiB（14,495,744 B） | `AC4EA79C6BFB64440790C495FD5B9D36FE477F2CA9209AAAF24CEBEC9453B19E` |

**尚未做**：重新跑一遍真机验收 —— 尤其 **PDF 实际打印落盘到文件**、**DOCX 在 Word 中重开**；
安装 / 卸载链路同上一轮，未重测。

### 3.25 盲测后的修复：查找回车、深色 PDF、默认卸载清理、安装向导品牌（2026-12-20，`b5671be`）

**来源**：桌面两份 2026-12-20 的盲测 docx ——《一页如歌_0.1.0_真机盲测报告》与
《一页如歌_vs_Typora_盲测对比报告》。四件修掉，一条待确认项未复现：

1. **B-01 S1：查找框按回车会删掉匹配词**。根因 `FindReplace` 的 onKeydown 用
   `event.currentTarget === findRef.current` 判断；handler 挂在 wrapper 上，currentTarget 永远
   是 wrapper，所以任何 Enter 都走 `onReplace()`，配合空的替换框就把当前匹配删了。改看
   `event.target`：查找框 Enter / Shift+Enter 是下一个 / 上一个，替换框 Enter 才替换，按钮的
   Enter 交给原生 click。新测试 `packages/ui/tests/find-replace.test.tsx` 4 条（含真 `EditorPane`
   源码模式：输入 alpha → Enter 后 `doc.content` 不变）；真机 UIA 走一遍 Ctrl+F → alpha → Enter
   → Ctrl+S，文件仍是 `FINDTEST alpha beta gamma FINDTEST`。
2. **B-02 深色主题 PDF 白底浅灰字**。WebView2 的打印预览不带深色背景，却带深色主题的浅色文字。
   `exportPage` 加可选 theme（默认跟当前），`handleExportPdf` 固定传 `light`；**HTML 导出仍跟
   编辑主题**，两份页面只有主题不同。新测试：深色编辑下 PDF 的 `data-theme=light`、HTML 的仍
   `dark`。真机切深色再导出：打印预览白底黑字，不再浅灰。
3. **B-03 卸载重装后仍恢复旧会话**。根因在 Tauri NSIS 模板：「删除应用程序数据」复选框默认不勾，
   默认卸载不会删会话与最近；passive（`/P`）卸载更会直接跳过确认页，`$DeleteAppDataCheckboxState`
   从没被置 1。现在 `installer/installer.nsi` 是从 Tauri v2.12.0 模板拷来的一份（`tauri.conf.json`
   的 `bundle.windows.nsis.template` 指过去），只改两处：复选框默认勾选；passive 卸载也走删除
   （`$UpdateMode <> 1` 时更新仍保留）。真机实测：新 NSIS 包 `/S` 覆盖安装后，新 uninstaller 的
   「删除应用程序数据」ToggleState=On；点取消退出未卸载。**用户取消勾选时保留数据仍是选择，
   更新仍不清**。
4. **B-04 NSIS 左侧横幅是 Nullsoft 默认**。用现有折页 M↓ 图标做了一套向导图：
   `installer/sidebar.bmp`（164×314，墨蓝渐变 + 图标 + 一页如歌 / Pagelira / Markdown 编辑器 /
   0.1.0）、`installer/header.bmp`（150×57 白底小品牌）；配置 `sidebarImage` / `headerImage` /
   `uninstallerHeaderImage`。真机截图验证欢迎页与第二页都把默认横幅换成了品牌图。
5. **待确认项——点「大纲」没切换**：没有复现。用 UIA 的 `SelectionItemPattern.Select` 选中
   「大纲」后，selected 从「文件」切到「大纲」，界面出现「文档里还没有标题。」（当时文档无标题）；
   再用带 `# Intro` / `## Detail` 的文档验证，能看到 Intro / Detail；现有
   `outline-panel.test.tsx` 3 条通过。推测盲测点击坐标 / 自动化（TabItem 只暴露 SelectionItem，
   不暴露 Invoke）造成，没改代码。

**测试**：`pnpm test` core 473 / 41 文件，export 56 / 4，ui 83 / 13（新增 1 个文件）；
`pnpm typecheck` 全绿；`pnpm tauri build` exit 0。Rust 侧本轮没改。

**最终包**（**取代 §3.24 的哈希**；版本 / 文件名 / NotSigned 同前）：

| 包                                  | 大小                      | SHA-256                                                            |
| ----------------------------------- | ------------------------- | ------------------------------------------------------------------ |
| `nsis/一页如歌_0.1.0_x64-setup.exe` | 13.34 MiB（13,984,558 B） | `FF16577EFCF7D8C54A004C4F76CBB3E2AE1289298ACA65C59CFB277982942638` |
| `msi/一页如歌_0.1.0_x64_zh-CN.msi`  | 13.82 MiB（14,495,744 B） | `5C966DB5A7EFAC8F9FF3BEC49A90775C29E11ED3B6958C4ABAA3DAA7C9E2523E` |

**真机补充**：为验证卸载页默认勾选，做了静默覆盖安装（`/S`）到已有安装目录
`%LOCALAPPDATA%\一页如歌`，打开新 uninstaller 看到 ToggleState=On 后取消，未卸载；测试前后已
备份并恢复 `%APPDATA%\com.pagelira.editor\newmd.json`。手工验收仍需重跑：本次盲测发现的 S1
是功能回归，旧的手动验收清单的「空白首启 / 卸载干净」也要跟着新默认走。

### 3.26 细节：安装时 Markdown 文件关联、中文未命名（2026-12-20，`90ce9bf`）

**来源**：首轮真机初测通过后用户提的细节：安装时希望能把 `.md` 设成用一页如歌打开，而不是自己到系统里
翻；中文界面新建文档仍叫 `Untitled.md`。顺手把导出 / 保存的默认名也随界面语言走。

- **安装时的选项**：`tauri.conf.json` 的 `bundle.fileAssociations` 声明 `.md` / `.markdown` →
  `Pagelira.Markdown`（「一页如歌 Markdown 文档」）。NSIS 模板在目录页后加了 nsDialogs 的
  「文件关联」页：复选框「用一页如歌打开 .md / .markdown 文件」**默认勾选**（新装）。页面把选择
  存进 `HKCU\Software\pagelira\一页如歌\FileAssociation`（`1` / `0`），之后安装 / 修复安装记得
  用户上次的选择；`/P`、`/S` 不弹页面，用记住的（没记过就默认开）。
- **注册内容**：`APP_ASSOCIATE` 写 ProgID 与扩展的默认；打开命令改成两边都带引号
  （`"$INSTDIR\...\newmd.exe" "%1"`，Tauri 模板原来的裸路径在带空格目录会坏）。另外写 `.md` /
  `.markdown` 的 `OpenWithProgids`、`Applications\newmd.exe`（FriendlyAppName / SupportedTypes）、
  `Software\pagelira\Capabilities` + `RegisteredApplications\Pagelira`，最后 `UPDATEFILEASSOC`，
  让它在「打开方式」和「设置 → 应用 → 默认应用」里叫「一页如歌」而不只是文件类型描述。卸载 / 取消
  勾选重装时只撤销自己注册的默认并清掉自备份，不碰别人的值；如果 Windows 的 `UserChoice`
  已记成我们的 ProgID，也会删掉该键，让 Explorer 重新询问，而不是留着指向已删 ProgID 的死引用。
- **默认程序的 Windows 边界**：Windows 8+ 的 `UserChoice` 有哈希保护，安装器不能合法静默改掉用户
  已选的默认程序。**本机实测**安装前的 `.md` 默认是 Typora；勾选安装后注册项都齐了（`.md` 的
  HKCU Classes 默认 `Pagelira.Markdown`、ProgID、OpenWithProgids、RegisteredApplications），但
  `...FileExts\.md\UserChoice\ProgId` 仍是 `Typora.md`，双击仍是 Typora。安装页的文字如实写了：
  「若 Windows 已另有默认程序，系统会保留你的选择，可在 设置 → 应用 → 默认应用 中更改。」如果
  这台机器之前没有 `UserChoice`，Windows 会落到 HKCU Classes 的 `Pagelira.Markdown`（本轮没清
  UserChoice 去验证这一步）。
- **本机验收**：`setup.exe /S` 之后 `FileAssociation=1`、`.md` 与 `.markdown` 默认都是
  `Pagelira.Markdown`；`OpenWithProgids`、带引号的 `shell\open\command`、`Applications\newmd.exe`、
  `Capabilities`、`RegisteredApplications` 都在。把 flag 改 `0` 再 `/S` 重装：`.md` 默认回到原备份
  `MdView`，Pagelira 的 ProgID / OpenWithProgids / RegisteredApplications / Capabilities 都删掉；
  删 flag 再 `/S` 恢复。交互页也用 UIAutomation 看了：标题「文件关联」，复选框 ToggleState=On。
- **中文未命名**：`packages/core/src/stores/editor.ts` 的 `makeUntitled` 从写死 `Untitled` 改成
  `t("common.untitled")`（中文「未命名」/ 英文 `Untitled`）：`未命名.md`、第二个 `未命名-2.md`；
  英文界面仍是 `Untitled.md`。i18n 未初始化时（core 单测）`t` 返回 key，回落 `Untitled` 保持原
  测试。新增 `packages/core/tests/untitled-name.test.ts`；四个导出 UI 测试的默认名改成中文页面下的
  「未命名.*」。

**测试**：core **474** / 42 文件，export 56 / 4，ui 83 / 13，`pnpm typecheck` 全绿，
`pnpm tauri build` exit 0。

**最终包**（**取代 §3.25 的哈希**；版本 / 文件名 / NotSigned 同前）：

| 包                                  | 大小                      | SHA-256                                                            |
| ----------------------------------- | ------------------------- | ------------------------------------------------------------------ |
| `nsis/一页如歌_0.1.0_x64-setup.exe` | 13.34 MiB（13,985,060 B） | `1E72CB57086530E7EC87372E0E1BD2C6E17782568B8482CCE101562E3AD65C6D` |
| `msi/一页如歌_0.1.0_x64_zh-CN.msi`  | 13.83 MiB（14,503,936 B） | `3E7FEBB946F2D6EB6F41A5840522B33496B7F0358AB2DED2C08BBCD6B4F5BBD7` |

**未做 / 边界**：没有新增 app 内的「设为默认」入口，也没有绕过 UserChoice；本机因为已有 Typora
作为 `.md` 默认，用户还需在 Windows 默认应用里确认一次。MSI 用同一 `fileAssociations` 声明自动
注册关联（没有勾选页）；本轮只在 NSIS 上实测了关联开关和注册表状态。本轮也只落了用户点名的两条
细节，更多「像 Typora」的体验项未动。

### 3.27 Markdown 文件专属文档图标（2026-12-21，`1f2fc20`）

**来源**：用户把一页如歌设为 `.md` 默认打开方式后，桌面 `.md` 图标变成 Windows 的空白折角页；要求
做优化，但**不要和软件图标完全一致**。这确实是文件关联该做的一部分：Windows 通过 ProgID 的
`DefaultIcon` 取图标，MSI 的自动登记没有给图标；旧 NSIS 则用的是 app 的 exe 图标 —— 即使显示了也
会和软件图标一模一样。

- **新图标**：`apps/desktop/src-tauri/icons/markdown-document.png`（256 源图）与
  `markdown-document.ico`（16/20/24/32/40/48/64/128/256）。**奶白折页 + 细蓝灰文本线 + 墨蓝圆角
  小徽章里的米白 M↓**：和 app 的墨蓝大圆角底 + 折页是同一家族，但它是「文档」，不是软件图标；
  `app-icon.png` / `icons/icon.ico` 与窗口、任务栏 app 图标没有改。
- **NSIS**：`bundle.resources` 把图标送到安装目录根的 `markdown-document.ico`；模板的
  `APP_ASSOCIATE` 的图标参数和 `Applications\newmd.exe\DefaultIcon` 都改成
  `$INSTDIR\markdown-document.ico,0`。卸载时 resource 的 `Delete` 已由 Tauri 模板处理，ProgID 随
  `APP_UNASSOCIATE` 删除。
- **MSI**：用一份从 Tauri v2.12.0 拷来的自定义 WiX 模板 `installer/main.wxs`（`bundle.windows.wix.template`），
  给每个 `一页如歌.<ext>` 的 ProgId 加 `HKLM\Software\Classes\一页如歌.<ext>\DefaultIcon` =
  `[INSTALLDIR]markdown-document.ico,0`；图标文件作为 resource 进 MSI。生成的 main.wxs 和用
  WindowsInstaller 查到的 Registry 行都核对过。**坑**：WiX 模板里 `\{{...}}` 会被 Handlebars 吃掉
  反斜杠（第一次渲染成 `Software\Classes{{...}}`，light.exe 报 ICE03 Invalid registry path）；
  要沿用 Tauri 模板的写法，在 handlebar 前写两个反斜杠。
- **ICO 的坑**：Pillow 默认的 ICO 全是 PNG 条目（包括 16–32），Windows Shell **不认**，即使
  `System.Drawing.Icon` 能读、`DefaultIcon` 路径也对，`SHGetFileInfo` 还是回落成通用空白页。改成
  16–128 用 DIB（BMP）、只有 256 用 PNG 的混合 ICO 后，新建临时扩展名指向 `Pagelira.Markdown`
  时 `SHGetFileInfo` 返回了「一页如歌 Markdown 文档」和奶白折页图标。**根因不在注册表写法**，别
  再去改 `DefaultIcon` 的引号或逗号。
- **真机核对**：最新 NSIS `/S` 安装后，`HKCU\Software\Classes\Pagelira.Markdown\DefaultIcon` 与
  `Applications\newmd.exe\DefaultIcon` 均指向已安装的 `markdown-document.ico`；`SHGetFileInfo`
  在全新的临时扩展名（避免旧 `.markdown` 的图标缓存）上确实抽到新图标。MSI 的 `File` 表含
  `markdown-document.ico`、Registry 表含两个 `DefaultIcon` 行（`一页如歌.md` / `.markdown`）。
  **注意**：改过关联的 `.md` / `.markdown` 可能仍缓存旧空白图标；重启资源管理器或注销再登录后
  才刷新。这台机器的 `.md` `UserChoice` 仍是 `Typora.md`（Windows 保护），要看到 `一页如歌`
  的 `.md` 图标得先在「设置 → 默认应用」里再把 `.md` 选给它。`app-icon.png` 未动。

**测试**：本轮只改资源/安装模板，没有改 TS 或 Rust 逻辑；上一轮基线（core 474 / export 56 /
ui 83，`pnpm typecheck` 绿）仍成立。`pnpm tauri build` 重跑通过，NSIS 13.36 MiB、MSI 13.86 MiB。

**最终包**（**取代 §3.26 的哈希**；版本 / 文件名 / NotSigned 同前）：

| 包                                  | 大小                      | SHA-256                                                            |
| ----------------------------------- | ------------------------- | ------------------------------------------------------------------ |
| `nsis/一页如歌_0.1.0_x64-setup.exe` | 13.36 MiB（14,011,525 B） | `D86A3B1BE87E258DBA36BE2343BEF595866EDD1A39F87EF5324D1D68E3CD9D1B` |
| `msi/一页如歌_0.1.0_x64_zh-CN.msi`  | 13.86 MiB（14,532,608 B） | `DD6E022C20903E32F7BBB13CB8D2A61DE5692476D705751BBA92917BDDACC872` |

**未做**：没有把 `.md` 强行从 Typora 抢成默认（Windows `UserChoice` 的边界见 §3.26）；也没有验证
「已设置一页如歌为默认」后真实桌面的最终图标刷新（当前机器 `.md` 又显示 `Typora.md`）——但新
ProgID 的图标在全新扩展名上由 Shell 读到了。MSI 只核了数据库行，没在本轮重装一轮 MSI。

### 3.28 安装器主题刷新、自动首选非 C 盘目录（2026-12-21，`c74c279`）

**来源**：用户反馈安装向导仍偏「经典白底」，且目录页默认总在
`C:\Users\...\AppData\Local\一页如歌`；希望能自动检查其它本地盘，例如更喜欢 `D:\一页如歌`。

- **默认目录**：currentUser 全新安装先找 `D:`–`Z:`：必须是 `GetDriveTypeW == 3`（固定本地盘，网络盘 /
  光驱 / 可移动盘不取），不是 Windows 所在盘（`$WINDIR` 首字母），`DriveSpace` 可用空间 ≥ 200 MB，
  并实际试建 `盘符:\一页如歌` 再 `RMDir` 验证可写。第一个通过的就是 `$PreferredInstallDrive`；本机
  选中 `D:\一页如歌`。没找到可用盘才回落到原来的 `%LOCALAPPDATA%\一页如歌`。
- **已有 C 默认目录的迁移**：仍先调用 `RestorePreviousInstallLocation`。只有它返回的旧目录正好是
  旧的自动默认 `$LOCALAPPDATA\${PRODUCTNAME}` 时，才把新 `$INSTDIR` 设成首选盘并记下旧目录；用户
  自选的自定义目录一律保留。新文件、卸载器、注册表都写入后，才 `RMDir /r` 旧目录（且确认里面有
  `newmd.exe`）。本机实测：旧装在 C，目录页直接显示 `D:\一页如歌`（可用 454.0 GB），安装日志显示
  「输出目录: D:\一页如歌」「删除目录: C:\Users\...\Local\一页如歌\」；注册表 InstallLocation /
  UninstallString、开始菜单快捷方式、以及从「完成」启动的进程路径都指向 D；旧 C 目录已不存在。
- **美化**：`MUI_BGCOLOR "F8F4EC"` + `MUI_TEXTCOLOR "1D2A45"`（纸张暖白 + 墨蓝文案，欢迎/完成页和
  页眉统一）；`sidebar.bmp` / `header.bmp` 重画为暖白页眉 + 深蓝侧栏、加「把一页，写成歌。」与
  「安装向导 · 0.1.0」。欢迎、目录、完成三页的中英文案改为自己写的品牌文案（`installerWelcome*`
  / `installerDirectoryText` / `installerFinish*`），底部 `BrandingText` 改为
  `一页如歌 · Pagelira 0.1.0`，不再显示 Nullsoft 的版本行。真机截图核对了欢迎、目录、完成三页。
- **坑**：`FileFunc.nsh` 的 `${GetDrives}` 回调在这个 NSIS 3.11 / Unicode 模板里实测没有被调用
  （诊断日志只有调用后的 `preferred=[]`、没有任何 callback 行；`ALL` 也一样），推测是它的
  `Call $1`/回调变量约定与我们的脚本不合。最后换成显式 `D:`–`Z:` 循环 + `GetDriveTypeW` +
  `DriveSpace`，一次成功。不要无故换回 GetDrives。

**测试**：本轮只改 NSIS 模板和两张向导位图，没改 TS / Rust 逻辑；上一轮基线
（core 474 / export 56 / ui 83，`pnpm typecheck` 绿）仍成立。`pnpm tauri build` 重跑通过；
交互安装从 C 迁到 D 成功，结束后从 D 启动过一次。最终包：

| 包                                  | 大小                      | SHA-256                                                            |
| ----------------------------------- | ------------------------- | ------------------------------------------------------------------ |
| `nsis/一页如歌_0.1.0_x64-setup.exe` | 13.37 MiB（14,014,906 B） | `852D3A4DF4EB0B11EB7D107F6B8B32D659A375F9C066BF2EADEA4DE74AFDE0EA` |
| `msi/一页如歌_0.1.0_x64_zh-CN.msi`  | 13.86 MiB（14,532,608 B） | `FB9B1A53CD61EA585798611078EA802BCF4CF4620C9EBCDFDA1BA15D1D466DB7` |

**未做**：MSI 不做目录选择（per-machine 的 `Program Files`），本轮也没重装 MSI；没有在只有 C 盘 /
没有足够空间 / D 只读的机器上逐个验证回退分支（逻辑已留回退到 `%LOCALAPPDATA%\一页如歌`）。

### 3.29 干净 Windows 11 虚拟机验收 + NSIS 卸载快捷方式重试（2026-12-21，`a850126`）

**来源**：按发布顺序做干净机器验收。环境是宿主 Hyper-V 里的 `Pagelira-CleanTest`：4 vCPU、6 GB
内存、80 GB 动态 VHDX、Default Switch，本地管理员 `tester`（密码不写进仓库）。来宾是简体中文
**Windows 11 企业评估版 26H2，Build 26300.9457**，从微软 Evaluation Center 的官方 x64 ISO 安装；
ISO SHA-256 与微软校验页一致（`B37A06D5…667A84`，90 天评估版）。安装完没有复制任何一页如歌
文件时取了检查点 `Before Pagelira`；NSIS、MSI 两轮都先恢复它。

**NSIS（交互与 `/S` 两路都验过）**

- 干净 VM 只有 C 盘：目录页正确回退到 `%LOCALAPPDATA%\一页如歌`（没有硬凑一个 D:）；欢迎页暖白
  主题、新侧栏文案、目录页说明、文件关联页默认勾选、完成页两个勾选框和品牌页脚都与实机截图一致。
  安装目录 / 开始菜单 / 桌面快捷方式 / `DisplayVersion 0.1.0` 都已核对。
- 文件关联：`HKCU\Software\Classes\.md` 与 `.markdown` 都指向 `Pagelira.Markdown`，该 ProgID 的
  open command 和 DefaultIcon 都在安装目录；`RegisteredApplications`、`FileAssociation=1` 核对。
  用 `ShellExecute` 打开 `feature-tour.md`，窗口标题是 `一页如歌 — feature-tour.md`，正文渲染正常。
- 四种导出（从样张、快捷键触发）全部生成通过：HTML 397,257 B、ZIP 900 B、DOCX 17,134 B、PDF
  163,442 B；ZIP 内的 `feature-tour.md` 与源文件逐字节一致；DOCX 是 18 项的合法 OOXML 包；PDF 有
  3 页且来自 WebView2 的「一页如歌 — 打印」预览（Microsoft Print to PDF）。文件在 VM 的
  `Documents`，四种文件也拷回了本机留档。**没有**在干净 VM 里另装 Word / 浏览器逐页复检排版。
- 卸载：确认页「删除应用程序数据」默认勾选；程序目录、开始菜单、应用列表项、用户文件关联、
  两个 app data 目录都删掉。**第一次交互卸载发现桌面 `一页如歌.lnk` 残留一次**（快捷方式目标
  路径是对的，其它都删净）。从检查点恢复后又连续验证了 6 轮（静默/交互、交互/交互、含打开
  样张等组合）都没再复现；不能用「偶发」放过去，所以加了下面的兜底。
- 卸载稳健性：在原有「目标 exe 匹配才删」的 `Delete` 后加一个最多 20 × 250 ms 的删除重试（只在
  文件仍存在时等），最后才 `Delete /REBOOTOK`。用 `FileShare.Read` 把桌面 `.lnk` 锁 3 秒、让
  `IsShortcutTarget` 能读但 `Delete` 失败来模拟：卸载器等了 5.6 秒，锁释放后快捷方式消失；
  正常无锁卸载仍然立即删掉。桌面快捷方式与 Start Menu / 卸载注册表 / app data 的边界都没有放宽。

**MSI**（再从 `Before Pagelira` 恢复）

- `msiexec /i setup.msi /qn`（提权的 PowerShell Direct）退出 0，约 2.9 秒；装到
  `C:\Program Files\一页如歌`，有 `newmd.exe`、`newmd_lib.dll`、`markdown-document.ico` 和
  `Uninstall 一页如歌.lnk`；注册表有 `一页如歌 0.1.0`，`UninstallString` 是产品码
  `{B1B7C48E-D313-451C-BDBB-B868C6593695}`。开始菜单在
  `ProgramData\...\Programs\一页如歌\一页如歌.lnk`，桌面快捷方式在 Public Desktop；`HKLM` 的
  `.md` / `.markdown` 默认类为 `一页如歌.md` / `一页如歌.markdown`。
- 启动 `Program Files\一页如歌\newmd.exe` 正常，中文界面显示；通过 MSI 的关联打开样张，标题
  `一页如歌 — feature-tour.md`。MSI 这轮没有再跑四种导出（NSIS 已跑）。
- `msiexec /x {B1B7C48E-D313-451C-BDBB-B868C6593695} /qn` 退出 0，约 1.1 秒；安装目录、公共桌面
  快捷方式、开始菜单文件夹、卸载项、`HKLM\Software\Classes\一页如歌.*` 全部消失。
  `%APPDATA%\com.pagelira.editor` 与 `%LOCALAPPDATA%\com.pagelira.editor` 仍在——符合 MSI 的
  已知边界，MANUAL-TEST I-07 要求如实记录，不判 FAIL。

**限制**：MSI 用提权会话的 `/qn` 安装，**没有目视 UAC 弹窗**；没在干净 VM 里重做英文界面 / 设置
切换 / 拖拽 / 输入法等 P1 手测。最终构建后只在 VM 里做了 NSIS 的静默安装 + 锁竞争卸载路径与
MSI 全流程；最终 NSIS 的 UI 页面沿用只差卸载重试这几行的上一构建截图。本轮未改 TS / Rust 逻辑，
`pnpm tauri build` 通过；上一轮测试基线仍为 core 474 / export 56 / ui 83。

`a850126` 时的包（随后 §3.30 加进了 `LICENSE.txt`；当前哈希看 §3.30）：

| 包                                  | 大小                      | SHA-256                                                            |
| ----------------------------------- | ------------------------- | ------------------------------------------------------------------ |
| `nsis/一页如歌_0.1.0_x64-setup.exe` | 13.37 MiB（14,015,270 B） | `8F00B837340F52C9BAC6765996EC39E7392D74312DCF954E2AA09CD4BB2163C3` |
| `msi/一页如歌_0.1.0_x64_zh-CN.msi`  | 13.86 MiB（14,532,608 B） | `2B6ED92F412EBE76EDA1905C8B19559B0785236BF4A233D29EACB751877AF34F` |

### 3.30 采用 MIT + NO CLAUDE License（MITNC-1.0）并随包分发（2026-12-21，`1968346`）

**来源**：用户在比较 MIT / Apache-2.0 后选择 “MITNC”；经确认指的是 MIT + NO CLAUDE
License（不是 Non-Commercial）。官方仓库：<https://github.com/the-shop/mitnc>。

- **许可证文本**：根目录 `LICENSE` 是官方 MITNC-1.0 主分支文本，只把版权行改为
  `Copyright (c) 2026 Pagelira contributors`；88 行、5,181 B，SHA-256
  `C7E3FE963F7FD1F02E15E9F618A23A1232A460F1CAA2F56E4A8797833CDD7FCA`。它给除
  Anthropic, PBC 及其关联方 / 代表其行事的员工承包商代理 / 其模型、爬虫与训练评估流水线等
  Excluded Party 外的所有人 MIT 式权限，允许商用；再分发和衍生必须保留同样的排除条款。
  **它是 source-available，不是 OSI 认可的开源许可证**，SPDX 用 `LicenseRef-MITNC-1.0`。
  文档里不能把它叫标准 MIT，也不能说 GitHub 会识别为开源；第三方依赖仍按各自原许可。
- **仓库内元数据**：根 `package.json` 和 core / export / ui / desktop 四个 workspace
  `package.json` 都加了 `"license": "SEE LICENSE IN LICENSE"`；`apps/desktop/src-tauri/Cargo.toml`
  加 `license-file = "../../../LICENSE"`（`cargo metadata` 能解析到），未再放 `license` 表达式。
  README 新增 License 段，写明 source-available / not OSI-approved / SPDX（当时写的第三方 notice
  尚未整理，§3.31 已补）；Known gaps 删掉了「No license file has been chosen」。
- **随安装器分发**：`tauri.conf.json` 的 `bundle.resources` 加
  `"../../../LICENSE": "LICENSE.txt"`；`pnpm tauri build` 0。生成的 NSIS 有
  `File ... LICENSE.txt` 与卸载 `Delete`，WiX 有对应的 `File Name="LICENSE.txt"`。在干净 VM
  快照里分别只装一种包：NSIS 与 MSI 安装后安装目录里都有 5,181 B 的 `LICENSE.txt`，各自的
  卸载器都把它删除（NSIS `/S` 卸载后目录与 LICENSE 均不存在，MSI `/S` 卸载同样）。这次只是
  加文本资源；四种导出、主题、D 盘迁移等行为未改，不重跑了完整手测。

`1968346` 时的包（把 MITNC 文本打进安装器后；随后 §3.31 加入第三方 notices，当前哈希看 §3.31）：

| 包                                  | 大小                      | SHA-256                                                            |
| ----------------------------------- | ------------------------- | ------------------------------------------------------------------ |
| `nsis/一页如歌_0.1.0_x64-setup.exe` | 13.37 MiB（14,017,170 B） | `47EAA553D152780A8BA51B3B9DCDEC6D3E08A6C67DA5F73EBBE53139B47BD975` |
| `msi/一页如歌_0.1.0_x64_zh-CN.msi`  | 13.86 MiB（14,532,608 B） | `7D6D1108FAECA6E03F19BD10AB3B72A5F3FA3B6B374327BB7A8EBBF2A22D35F2` |

**未做**：第三方依赖的致谢 / NOTICE 当时仍未整理（随后 §3.31 已补）；README 截图、CSP、ADR 同步仍开。

### 3.31 第三方依赖 NOTICE 生成与随包分发（2026-12-21，`9a5334a`）

**来源**：按发布合规顺序收「第三方依赖的致谢 / NOTICE」。新增根目录
`THIRD_PARTY_NOTICES.md`，730,788 B、14,150 行，SHA-256
`20E312BF85C287C9904AEF490C083AE567D8408A8E3AAB42888E0618A41894B3`。它由
`scripts/generate-third-party-notices.mjs`（`pnpm notices`，Node 内置模块）从已安装的生产树生成：

- **294 个 npm 包版本**（`pnpm licenses list --prod --json`）和 **238 个 Rust runtime crate
  版本**（`cargo metadata --filter-platform x86_64-pc-windows-msvc`，只走 app crate 的 normal
  dependency；19 个只在 build 时用的 Rust crate 与 devDependencies 不进包、不计入）。
- 每个包一行：版本、声明的许可证表达式、npmjs / crates.io 的版本页、链接到 `T###` 文本块。
  license 文件按内容（统一 CRLF→LF 后）去重，共 **253 份不同的许可证原文**，每份只印一次，各包
  用锚点互链。双许可包的原生多份 license 文件都保留（不替使用者选 license）。
- 并非所有依赖都是 MIT：如 `elkjs@0.9.3` 是 EPL-2.0，5 个 Rust crate 是 MPL-2.0，另有
  Apache-2.0、BSD-3-Clause、Zlib、Unicode-3.0、Unlicense 等；文本块覆盖这些原文，每行的
  package 页链接就是对应版本的源码获取入口。TypeScript 另带的 `ThirdPartyNoticeText.txt`
  也纳入。WebView2 runtime、NSIS、WiX、MSVC 等系统 / 构建工具不在列表；Tauri 来的安装器模板
  在文件开头记了 Tauri（MIT OR Apache-2.0），Tauri 自身在表里。
- **8 个 tarball 没带 license 文件**：npm 的 `format@0.2.2`、`remark-math@6.0.0`，crate 的
  `alloc-stdlib@0.3.0`、`defmt-parser@1.0.0`、`selectors@0.38.0`、`webview2-com@0.39.1`、
  `webview2-com-macros@0.8.1`、`webview2-com-sys@0.39.1`。从上游仓库（或同一 MPL/BSD 文本的另一
  crate）取了原文，存进 `scripts/third-party-overrides/`（含来源 README），生成器合并；所以
  不依赖生成时联网。另 `khroma` 的 package.json 没 license 字段但自带 license 文件是 MIT，
  `format` 的 README 也声明 MIT——这两处表里用 `MIT*` 并在表下注明。
- `.prettierignore` 排除生成的 NOTICE 和覆盖文本；`.gitattributes` 对这两类文件设
  `-whitespace`，因为原文里确实有行尾空格，必须逐字保留，不能再让 `git diff --check` 误报。
  `pnpm notices` 两次生成的 SHA-256 一致（确定性）。`pnpm test`（core 474 / export 56 / ui 83）
  与 `pnpm typecheck` 重跑通过。
- `tauri.conf.json` 的 `bundle.resources` 把 `THIRD_PARTY_NOTICES.md` 映射为
  `THIRD_PARTY_NOTICES.txt`；`pnpm tauri build` 0。恢复 `Before Pagelira` 后在干净 VM 分别安装
  NSIS / MSI：两个安装目录里的 `THIRD_PARTY_NOTICES.txt` 都是 730,788 B、SHA-256 与仓库一致，
  `LICENSE.txt` 也仍在；两边卸载都同时删掉两个文本，目录不残留。

当前包（NOTICE 随包后；替代 §3.30 的哈希）：

| 包                                  | 大小                      | SHA-256                                                            |
| ----------------------------------- | ------------------------- | ------------------------------------------------------------------ |
| `nsis/一页如歌_0.1.0_x64-setup.exe` | 13.41 MiB（14,062,660 B） | `70EC792E6BD64FEE72628DB01CF5149C15D8B709FD381F9FFDE8B38796240868` |
| `msi/一页如歌_0.1.0_x64_zh-CN.msi`  | 13.95 MiB（14,626,816 B） | `BCB89995F84114B31FD8A70AAA13488AD80277F4AB3487E4394BD861486C9022` |

**未做**：没有做外部律师的逐条合规审查；包级 notice 可复核但不是对每个 crate 的专利 / 法域结论。
README 截图、ADR 同步、CSP、签名与发布渠道仍开。

### 3.32 README 截图与 ADR 状态同步（2026-12-21，文档）

**来源**：继续发布合规顺序，收 README 与 ADR 的过时项。**不改代码 / 安装包**，所以包哈希仍是
§3.31 的 `70EC792E…` / `BCB89995…`，没有重打包。

- **README**：将顶部 Status 从 “milestone 4 of 6 complete” 改为「六项里程碑实现已交付，发布验收
  进行中」；在开头放入 `docs/screenshots/editor.png`（1307×713、72,901 B，SHA-256
  `259FBF2E15BA423F7E9FF27D34A9A4ADB767F3E7D94E23A856BAC1E8C115BFEF`）。图取自本次干净 VM 的
  MSI 验收画面（`一页如歌 — feature-tour.md` 的真实渲染，去掉 VM 连接器边框）；Known gaps 删掉
  「没有截图，UI 已变」的旧说明。
- **ADR-0001 §4**：里程碑计划表下补「实现状态（2026-12-21）」：M1–M6 交付物均已实现、M6 的
  ①–⑨ 切片收口；0.1.0 的 NSIS / MSI 已产出，干净 Win11 VM 过了安装、启动、打开样张、NSIS
  四种导出与卸载，MITNC 与第三方 NOTICE 已随包（指向 §3.29–§3.31）。同时写明这些
  **不把 `RELEASE.md` §2 的手测项和未决发布决定当已完成**。§7 变更记录加了同日一条。
- `docs/RELEASE.md` 的 **README** 与 **ADR 同步** 两项已勾选，说明见本节。Prettier 检查通过；
  当时其余发布项（CSP、版本号、签名、渠道等）仍照清单开放，CSP 与版本号随后见 §3.33。

### 3.33 版本号定为 `0.1.0`，生产 CSP 收紧（2026-12-21，`e929f3a`）

**来源**：用户确认保持 `0.1.0` 作为首个安装版，并同意继续收 CSP。代码只改
`apps/desktop/src-tauri/tauri.conf.json`（版本字段本来就全是 `0.1.0`，未改数字）；文档、图标名和
包名不变。

**生产 `csp`（对象式指令表）**：

- `default-src 'self'`；`object-src 'none'`；`base-uri 'self'`；`form-action 'none'`。
- `script-src 'self' 'wasm-unsafe-eval'`。没有 `unsafe-inline` 也没有 `unsafe-eval`；Shiki 的
  Oniguruma 引擎是打包内的 WASM，所以必须留 `wasm-unsafe-eval`。Tauri 构建时会把打包脚本的
  sha256 自动追加到响应头，实际见下文。
- `style-src 'self' 'unsafe-inline'` 是**必要残留**：设置的「用户自定义 CSS」会被
  `useUserCss` 写进运行时创建的 `<style>`，React 还用 style 属性（样张里有 75 个 `[style]`），
  KaTeX / Mermaid 也会插入内联样式。Tauri 只给构建期 HTML 内的样式加哈希，动态 CSS 无法预知；
  去掉它会把用户 CSS 和这些样式一起打断。生产响应头实测就是 `style-src 'self' 'unsafe-inline'`
  （没有自动加 style hash/nonce）。
- `img-src 'self' data: blob:`、`font-src 'self' data:`（本地图 / 内联图与 KaTeX 字体）。
- `connect-src 'self' ipc: http://ipc.localhost` —— 只允许应用自身和 Tauri IPC；没有远程
  HTTP(S)、CDN、WebSocket 来源。`worker-src 'self' blob:` 给打包依赖的 worker 路径；没有
  `worker-src` 以外的新来源。
- **`devCsp` 单独一层**：只在开发时用于 Vite HMR 的 `unsafe-inline` / `unsafe-eval` 与
  `ws://localhost:5173`、`http://localhost:5173`；生产不采用。两层写在同一处，避免开发期把生产
  放宽而不知道。

**验证**：

- 为查运行时响应，临时把 `additionalBrowserArgs` 设为远程调试端口 `9222` 的参数，`pnpm tauri build --no-bundle` 后经 WebView2 DevTools Protocol
  查看：实际响应头包含上述生产指令、`script-src` 的 sha256 和 `'wasm-unsafe-eval'`，**没有**
  `unsafe-eval` / inline script；DOM 的 `__TAURI_INTERNALS__.invoke` 可用，开样张后
  `feature-tour.md` 正常显示。启动后及打开样张期间 `securitypolicyviolation` 事件为 **0**，
  KaTeX 2 个（1 display）、SVG 4 个（含 Mermaid 的图），字体资源同源加载，样式变量与 75 个
  inline style 正常生效。
- 测完已删掉临时的调试参数并检查最终 exe **不含** `remote-debugging-port=9222`；最终 exe 再于
  主机以样张启动，窗口标题 / UIA 内容正常（可见 `feature-tour.md` 与正文）。
- `pnpm tauri build` 退出码 0，重新产出 NSIS / MSI；没有改 TS / Rust，`pnpm test` / `pnpm typecheck`
  重跑全过。**写本节时未做（随后 §3.34 已补）**：
  没有在干净 VM 重走四种导出；PDF 打印窗是从独立 loopback HTTP 服务打开的
  (`WebviewUrl::External`)，不在 Tauri 资源的 CSP 响应路径上，但没有拿新包重测打印对话框。
  也没有启动 `pnpm tauri dev` 实际验证 HMR 的 dev CSP。签名、自动更新、发布渠道照旧开放。

当前包（CSP 收紧后；替代 §3.31 的哈希）：

| 包                                  | 大小                      | SHA-256                                                            |
| ----------------------------------- | ------------------------- | ------------------------------------------------------------------ |
| `nsis/一页如歌_0.1.0_x64-setup.exe` | 13.41 MiB（14,064,047 B） | `3F1AE3269A6F85C61F11E700954C69EFC664DDA99093530020EC5ABCC059498C` |
| `msi/一页如歌_0.1.0_x64_zh-CN.msi`  | 13.95 MiB（14,626,816 B） | `11843146DB2C3A4F9FA357034DDCB97FC552AFBE789E1244BD7C3C7AA2E0FED0` |

### 3.34 CSP 后的干净 VM 回归：四种导出通过（2026-12-21，文档）

**来源**：补 §3.33 留下的「没有在干净 VM 重走」缺口。从 `Before Pagelira` 检查点启动 VM，
用**当前最终 NSIS**（`3F1AE326…`）在只有 C 盘的来宾里 `/S` 安装：退出码 0，装在
`%LOCALAPPDATA%\一页如歌`，`newmd.exe` 产品版本 `0.1.0`，桌面快捷方式在，`LICENSE.txt` 与
`THIRD_PARTY_NOTICES.txt` 都在。登录 `tester` 后打开桌面上的 `feature-tour.md`，窗口标题正确，
正文可见（这次没有重装 MSI）。

从样张用快捷键触发四种导出，在 VM 的 `Documents` 得到以下结果（副本和截图留在本机 Hyper-V
证据目录，不在仓库）：

| 导出         |      大小 | 验证                                                                                                                       |
| ------------ | --------: | -------------------------------------------------------------------------------------------------------------------------- |
| HTML         | 397,257 B | 有 `<!doctype html>` 与内嵌 `<style>`                                                                                      |
| Markdown ZIP |     900 B | 唯一成员 `feature-tour.md`，字节与源文件一致（SHA-256 `BBEA4C7116DF0DFA5B5E384DAFB6EFAC15BC2D490B2E6F2C8949CBB4BECE5931`） |
| DOCX         |  17,136 B | ZIP 校验通过（`testzip()` None），18 个成员，含 `word/document.xml`                                                        |
| PDF          | 162,450 B | `%PDF-1.7`，3 页，`%%EOF` 结尾；来自标题为「一页如歌 — 打印」的 WebView2 预览，打印机为 Microsoft Print to PDF             |

HTML / ZIP / DOCX 的保存对话框和 PDF 的「将打印输出另存为」都被实际走过，因此确认新的 CSP
没有挡住 PDF 打印窗口或导出流程。验证后 `Stop-VM -Force`、恢复 `Before Pagelira` 检查点，
VM 保持 Off。**未做**：CSP 后未重装 MSI；没有在 Word / 浏览器里逐页检查导出排版，没有实际
启动 `pnpm tauri dev`。代码和包均未改，哈希仍是 §3.33。

### 3.35 内置 Tauri 应用内更新与 0.1.0 分发决定（2026-12-21，`98d7763`）

**来源**：用户拍板 0.1.0 的分发决策：**不买 Windows 代码签名证书；内置 Tauri updater；
GitHub Releases 渠道；只做 x64，WebView2 系统已有就用、缺失时由安装器下载 bootstrapper**。
前三项已在代码 / 配置里落地；第四项保持当前构建与安装器默认 `downloadBootstrapper` 行为。
`RELEASE.md` §4 的四项决策因此勾选，剩下的只有真机手测、上传 Release、首次更新实机验证。

**运行时**：

- 官方 updater 插件 `tauri-plugin-updater`（Rust）与 `@tauri-apps/plugin-updater` 都钉在
  **2.13.1**（JS/Rust 同版）；`Cargo.toml` 的 `rust-version` 升到 **1.90**（插件的实际要求）。
  Rust 注册插件，capability 加 `updater:default`；没有加 `tauri-plugin-process`，因为 Windows
  updater 安装时自己退出并由安装器重启（`restartAfterInstall: true`）。
- `tauri.conf.json`：`bundle.createUpdaterArtifacts: true`；`plugins.updater.endpoints` 指向
  `https://github.com/229Days/NewMD/releases/latest/download/latest.json`；
  `requireSignedVersion: true`（签名注释绑定 `version:0.1.0`，防旧包冒充）；
  Windows `installMode: passive`。公钥在 `plugins.updater.pubkey`，私钥不在仓库。
- 设置面板底部新增「更新」。只做**手动检查**（启动时不自动联网），状态覆盖检查中、已是最新、
  有新版本（版本 + notes）、下载进度、安装中、失败原文。UI 通过新增的可选
  `PlatformAdapter.checkForUpdates` / `installUpdate` 调 Tauri，浏览器适配器没有这两个方法，
  整段不显示；`packages/ui/tests/updates.test.tsx` 覆盖了这条状态机。
- `scripts/make-updater-manifest.mjs` 在签名构建后生成 `release/v<version>/`：
  `latest.json` + NSIS exe/msi 与各自的 `.sig`（`release/` 已忽略；v0.1.0 首次上传后的
  ASCII 文件名校正见 §3.36）。清单同时有
  `windows-x86_64-nsis`、`windows-x86_64-msi`、`windows-x86_64`（后备指 NSIS）；updater 会按
  已安装包的 bundle 类型选择条目。完整操作（含构建环境变量、版本号同步、上传后验证）写在
  [UPDATER.md](UPDATER.md)。
- 更新签名密钥已在本机生成：`%USERPROFILE%\.tauri\pagelira.key`（加密私钥）、
  `.tauri\pagelira.key.password`、`.tauri\pagelira.key.pub`。**私钥/密码须离线备份**；丢失后
  已安装用户无法再通过内置更新收到新版。`.gitignore` 增加 `*.key`、`*.key.password`、
  `release/`，公钥按内容入配置。这是更新包 Minisign 签名，**不是** Windows Authenticode 签名，
  SmartScreen 仍可能出现。

**验证与限制**：

- `pnpm test` 现为 core 474 / ui **88**（新增 5 条更新 UI 测试）/ export 56；`pnpm typecheck`
  （core / export / ui / desktop）与 Prettier 全过；`pnpm tauri build` 带签名环境变量退出码 0，
  生成 NSIS 与 MSI 各一份 `.sig`。解码两条 `.sig`，trusted comment 都有 `version:0.1.0`；
  `latest.json` 三个平台的 URL 已按 GitHub 路径编码，签名字符串非空。
- 在最终 exe 的主机窗口里经 UI Automation 打开「设置 → 更新」并点「检查更新」：按钮会禁用并
  显示「正在检查更新…」，约十几秒后显示 `更新失败：Could not fetch a valid release JSON from
the remote`。这是目前没有 GitHub Release（`/releases/latest` 是 404）的预期结果，也证明插件
  已注册、`updater:default` 权限生效、网络与错误状态机跑通。**未做**：真正从旧版下载并安装
  新版的端到端验收（需要先上传首个 Release，再发一个更高版本）；没有为 updater 再跑一遍完整
  干净 VM 安装/导出。写这段时 `release/v0.1.0/` 只在本地；随后已 push 并把 v0.1.0 发布到
  GitHub Releases，修正过程见 §3.36。
- 新增的 38 个 Rust / 1 个 npm 生产依赖重新生成进第三方声明：现为 **295** 个 npm 包版本、
  **280** 个 Rust runtime crate、**287** 份不同许可原文，`THIRD_PARTY_NOTICES.md` 变成
  839,651 B（`§3.31` 的 294/238/253/730,788 B 是加入 updater 前的历史快照）。生成器仍无缺失
  license；`pnpm notices` 退出 0。`THIRD_PARTY_NOTICES.txt` 随新包更新。

当前包（updater 构建，已是最终本地产物，替代 §3.34 的哈希）：

| 包                                  | 大小                      | SHA-256                                                            |
| ----------------------------------- | ------------------------- | ------------------------------------------------------------------ |
| `nsis/一页如歌_0.1.0_x64-setup.exe` | 14.06 MiB（14,745,495 B） | `9260735632B2138D575828D7BDBE1599D7A74149C4ED83706B9B5DB77A0CA614` |
| `msi/一页如歌_0.1.0_x64_zh-CN.msi`  | 14.95 MiB（15,671,296 B） | `9981618BC434C2EE10E367C0F867C83BFD082EB05BA406F783B937969D9B5663` |

两个 `.sig` 也在各自 `bundle/nsis`、`bundle/msi` 同目录；`release/v0.1.0/` 另有同样四个文件 +
`latest.json`（全部被 `.gitignore` 排除）。

### 3.36 GitHub Releases v0.1.0 发布与 ASCII asset 名修复（2026-12-21）

**来源**：用户同意继续发布。先把 `main` 从 `0a88285` 推到 `7a830b3`（origin/main 与本地对齐），
然后 `gh release create v0.1.0` 发布 **公开、已发布、Latest** 的 Release：
<https://github.com/229Days/NewMD/releases/tag/v0.1.0>。初版上传了 `latest.json`、
`SHA256SUMS.txt`、两个安装包与两个 `.sig`；Release 备注写了功能、SHA-256、SmartScreen 与
MITNC-1.0。

**踩坑**：GitHub 会把非 ASCII 的 asset 名压成下划线——上传本地 bundle 原名
`一页如歌_0.1.0_x64-setup.exe` 后，Release 里实际变成 `_0.1.0_x64-setup.exe`（`.sig`、msi 同样）。
初版 `latest.json` 的 URL 还是百分号编码的中文原名，下载 404。**没有用户受影响**：当时刚创建
Release，马上发现并修复。

**修复**：更新 `scripts/make-updater-manifest.mjs`，交给 GitHub 的文件名改用 ASCII 产品名
`Pagelira_<version>_x64-setup.exe` / `Pagelira_<version>_x64_zh-CN.msi` 及同名 `.sig`；同步生成
`SHA256SUMS.txt`（含 `latest.json`，共五条）。重新生成 `release/v0.1.0/` 六个文件，用
`gh release upload --clobber` 覆盖，删除四个下划线开头的中文错误名 asset，并用 `gh release edit`
把 Release 备注的安装包名也改成 Pagelira。二进制和签名未重新构建（哈希与 §3.35 一致）。

**发布后核验**：

- Release 的六个 asset 是 `latest.json`、`SHA256SUMS.txt`、`Pagelira_0.1.0_x64-setup.exe`(+`.sig`)、
  `Pagelira_0.1.0_x64_zh-CN.msi`(+`.sig`)；GitHub API 报的 SHA-256 摘要与本地构建一致。
- `curl -L https://github.com/229Days/NewMD/releases/latest/download/latest.json`：先有一小段
  GitHub CDN 缓存还回旧版（中文 URL、pub_date 12:55Z）；约几分钟后改为修正后的 `pub_date`
  13:04:40Z，三个 URL 都是 ASCII `Pagelira_…`。`curl -L -I` 对两个 exe/msi 与两个 `.sig` 及
  `SHA256SUMS.txt` 都得到 **200**，`Content-Length` 与本地文件一致（14,745,495 / 444 /
  15,671,296 / 444 / 466）。
- **未做**：没有构建第二个版本做真实的「0.1.0 → 更高版本」下载安装/重启验收；等下一次发版
  补上。也没有在这次发布后再跑一遍干净 VM 安装（二进制与 §3.35 相同，只是改了发布 asset 名）。

---

## 4. v1.0 功能缺口：7 项全部收口（**本轮范围已走完**）

> 每一片都走 `/tdd`：先失败测试，再最小实现，再重构。

前六片：拖拽（§3.2）、本地路径插入（§3.3）、front matter 编辑（§3.4）、Shiki 高亮（§3.5）、
`[TOC]` 目录（§3.6）、重命名引用重写（§3.7）。

**第七项（多光标）是收窄，不是实现**：源码模式做了，WYSIWYG 明确不做 —— 决定与理由全在
`docs/adr/0004-multi-cursor-scope.md`，落地记录见 §3.8。所以这一栏从「6/6 中 5 项」变成
**「7 项 6 实现 + 1 收窄」**，而**下一件该做的事是 M6**（§6），不是补 WYSIWYG 多光标。

**收口时新冒出来的一条孤儿**（原先被这一项挡着，现在没人认领）：`sameTab` 按 `(path, fileName)`
认标签，所以一次重命名会**清掉那个标签的撤销历史**（ADR-0003 §2.8）。原先写的是「等多光标那一片
做完、标签有了稳定身份再修」，而多光标已经决为不做 —— 于是它变成一件**独立**的事，跟多光标无关。
要修就是给标签一个稳定身份（例如一个不随路径变的 id），**别顺手修**：它会碰到 `EditorPane` 的
文档切换判定，属于该单开一片的活儿。

原先留在这里的 ② 里有一条**已经证明是错的**，留着当教训：

- ~~「源码模式多光标由 CodeMirror 自带（ADR 行 158 明确选型理由就是它）」~~ —— **错**。
  CodeMirror 要显式打开 `EditorState.allowMultipleSelections`，没有任何 `@codemirror/*` 包替调用方
  打开，本仓也从没打开过。ADR-0001 行 158 说的是**选型理由**（它确实比自研强），不是「装了就生效」。
- 另一条只是**行号错了**：`wysiwyg.ts` 的 `.use(...)` 列表在 **1439–1471 行**，不是 1063–1085
  （那个文件一共 1548 行）。WYSIWYG 侧确实没有任何多光标配置，这部分结论仍然成立。

<details>
<summary>② 原文留档（已结案，别再照着做）</summary>

- 现状（当时核实）：WYSIWYG 侧 `wysiwyg.ts` 的 `.use(...)` 列表**没有任何多光标配置，也没有测试**。
  在 `prosemirror-state@1.4.4` / `prosemirror-view` 的 `dist` 里也搜不到
  `rectangularSelection` / `crosshairCursor` 这类现成导出 —— 可能在别处、要自己写 plugin，
  或者 Milkdown 根本没开。
- **第一步**：查清「ProseMirror 这边能不能开、Milkdown 挡没挡」，**然后再写失败测试**；
  不要在没有红测试的情况下直接改 `.use(...)` 列表。

</details>

---

## 5. 用户本轮**没有选**的三类待办（明确留着，别顺手做掉）

### 5.1 质量门槛：E2E / Playwright 基建（ADR §2.10 行 171）

- 仓库里**没有任何 `*.spec.ts`、没有 playwright 依赖**。
- ADR 要求覆盖：打开/保存/自动保存、WYSIWYG↔源码切换、图片粘贴落盘、查找替换、三种导出；
  Tauri 侧用 `tauri-driver` / WebDriver，或先在浏览器模式跑核心用例。
- **2026-10-16 起，这条从里程碑门槛里正式移出**：ADR-0001 §4 那句「每个里程碑结束时必须：跑完 golden +
  **E2E** + 中文输入法手测」已删掉 E2E 三个字（[ADR-0005](docs/adr/0005-export-and-experience.md) §2.2）。
  理由是它**从来没有被执行过** —— M1–M5 一次都没跑，五个里程碑照样全标了 ✅，而一条从不被执行的
  要求只会训练读者忽略要求。**M1–M5 的 ✅ 也都不含 E2E。**
- 于是它和 §5.2 / §5.3 一样，是一件**独立、没人认领**的工作，而不是某一片的尾巴。

### 5.2 小修清账（**逐条本轮核实过**）

| 项                          | 核实结果                                                                                                                                                         |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `find.openHint` 死 key      | ✅ 成立：`zh-CN.json:68` / `en-US.json:68` 有，**源码无一处引用**。守卫只查 `t(` 能解析，不查反向                                                                |
| `RECOVERY_KEY` 只写不读     | ✅ 成立：`core/src/autosave.ts:15` 声明、`:99` 写入，**全仓无读取** —— 崩溃恢复没接上                                                                            |
| 找替换缺「N/M」计数         | ✅ 成立：`FindReplace.tsx` 只有 `find.noMatches`，没有当前第几个 / 共几个                                                                                        |
| `pnpm build` chunk 体积警告 | ✅ 成立且**变大**：`index` 1.63 MB、`elk` 1.47 MB、`cynefin` 688 KB、`mermaid.core` 669 KB；Shiki 之后产物 371 个 chunk / 16.2 MB（见 §3.5，用户已拍板保持全量） |
| 状态栏 WYSIWYG 光标不更新   | ❌ **不成立，别去修**：`wysiwyg.ts` 的 `changeWatcher` 已在 selection 变化时回调 `onCursorChange`，`EditorPane` 也接了 `setCursor`，两条引擎路径都通             |

**这张表之外还有一条，③ 号切片撞上时顺手修了**（记在这里是免得下一个人再发现一遍）：原生对话框的
筛选名。Rust 侧 `pick_file` / `pick_save_path` 给每个筛选器都写死 `"Markdown"`，`tauri.ts` 又把
`FileFilter.name` 扔掉，于是插图时说「打开 Markdown 文件」。名字现在两头都传（§3.13），但**它只有在
真窗口里才看得见**，所以同时也进了 ADR-0005 §3 的手测清单。

### 5.3 文档与合规

- 许可证 2026-12-21 已选定为 MITNC-1.0（source-available，非 OSI；§3.30），`LICENSE.txt` 随包；
  第三方依赖 `THIRD_PARTY_NOTICES.txt` 也已生成并随包（§3.31）。
- README 有干净 VM 的静态截图 `docs/screenshots/editor.png`，没有动图。
- ADR §4 已补「实现状态」并记入变更日志（§3.32）。
- 版本号定为 `0.1.0`，生产 CSP 已启用（§3.33）。
- CSP 后的最终 NSIS 已在干净 VM 重走四种导出并通过（§3.34）。
- 内置 Tauri updater、签名钥匙与 GitHub Release 的 manifest 已在 §3.35 / [UPDATER.md](UPDATER.md)；
  v0.1.0 的 GitHub Release 已发布（§3.36）；真实跨版本更新安装仍未实机验证。
- ADR §2.3 里关于插件的描述与实现**有出入**（更早的会话已发现）：**改 ADR，不要照着 ADR 改代码**。

---

## 6. M6「导出与体验」（**ADR-0005 已定案；①–⑨ 已走完，安装包已产出并通过干净 VM 验收**）

> 设计全文：`docs/adr/0005-export-and-experience.md`。**动手前读它，别读这一节。**
> 交付物 = HTML / PDF / DOCX / Markdown 四种导出、专注模式、打字机模式、拼写检查**开关**、打包安装
> （**i18n 删掉了** —— M4 就已完成）
> 验收 = 中文 PDF 分页正确；DOCX 在 Word 中可打开且结构正确

**切片的次序**（ADR-0005 §2.15）：

| #   | 切片                                                                        | 为什么在这个位置                                             |
| --- | --------------------------------------------------------------------------- | ------------------------------------------------------------ |
| ①   | ✅ 正文样式表（`core/src/document.css` + ui 接上 + 搬 front matter 那几段） | 同时是 HTML 导出的输入与专注模式的前提（§3.11）              |
| ②   | ✅ `packages/export` 起壳 + `@newmd/core/document` + MD→HTML 序列化器       | 定形状：渲染器怎么复用、CSS 怎么内联、图片怎么内联（§3.12）  |
| ③   | ✅ HTML 导出的通路（工具栏「导出」下拉 + 保存对话框 + 写盘）                | 让 ② 变成读者能按到的东西，也是 ④ 的基座（§3.13）            |
| ④   | ✅ PDF（隐藏 iframe + 系统打印）                                            | 撞 ADR-0001 §5 唯一那条「中」风险，也是两条验收之一（§3.14） |
| ⑤   | ✅ Markdown + zip                                                           | 独立于 HTML 序列化器，最便宜的一条后端（§3.15）              |
| ⑥   | ✅ DOCX                                                                     | 最大的一块，已知取舍（§3.16）                                |
| ⑦   | ✅ 专注模式 / 打字机模式                                                    | 与导出无关，唯一可以自由挪的两片（§3.17）                    |
| ⑧   | 拼写检查开关                                                                | 一片，接上现成的通路（`setSpellcheck` 今天零调用方）         |
| ⑨   | ✅ 打包安装 —— **NSIS + MSI 安装包已产出**（§3.21）                         | 收口；干净 VM 验收见 §3.29（其余手测见 RELEASE §2）          |

**形状一句话**：四条后端**共用一棵 mdast** —— 输入统一是 `getContent()` 那串 Markdown，导出侧自己
parse（复用 core 已定的 remark 链）。HTML 是自包含单文件（CSS 内联、图片 base64、公式按需带 KaTeX
woff2 字体）；PDF 就是把那份 HTML 塞进隐藏 iframe 打印；DOCX 里图走 PNG、公式降级为 LaTeX 源码；
Markdown 是原文 + 图片打 zip。

**必须记住的四件事**：

1. **`packages/export` 已经在了**（② 号切片），HTML 后端就是 `renderDocumentHtml(markdown, options)`，
   而 ③ 把它接到了工具栏与保存对话框上（`handleExportHtml`），④ 把同一条通路走成了 PDF
   （`handleExportPdf`，§3.14），⑤ 又走成了 Markdown + zip（`renderDocumentMarkdown` +
   `handleExportMarkdown`，§3.15），⑥ 又把同一条通路走成了 DOCX（`renderDocumentDocx` +
   `handleExportDocx`，§3.16）—— **⑦ 号切片与导出无关，但 UI 侧的新命令都照着这条走**：一个
   `hotkeys.ts` 条目 + 一个命令实现，编排住 `actions.ts`。四条后端的导出下拉已经齐了，不要再写第二个
   组件。图片写盘与压缩包 / Word 文件的通路走平台适配器（`writeBinaryFile`），别在 UI 里直接碰 Tauri
   插件。
2. **core 的 barrel 故意够不到 remark 链** —— 已经开了 `@newmd/core/document`，守卫测试是
   `packages/core/tests/document-subpath.test.ts`（走 import 图）。往里加东西前先读它，加完在
   `EXPECTED_FILES` 里登记。
3. **导出 HTML 复用的是 §3.5 那套 Shiki**：`highlight(code, lang)` 返回的 `{ offset, text, style }[]` 与
   编辑器形状无关，直接可用。**别**在导出侧重新 `import("shiki")` 一套自己的 tokenizer（两边迟早分叉）。
   代码块**不需要带 CSS**（颜色已经写在每个 token 的行内 style 上），只差 `highlight.css` 那一行。
4. **主题跟随当前、写死一份**；`[TOC]` 展开成 `<a href="#newmd-h-N">`，标题一律发位置 id。

ADR-0001 的 §2.7、§4、§6 未决问题 3/4 与 ADR-0002 的 §2.8、§3、§5 都已经跟着改过一遍了，
**别按旧版本的理解去做**。

---

## 7. 环境与命令（Windows 本机，踩过的坑）

```bash
pnpm test                                   # 全仓测试（core + ui + export）
pnpm typecheck                              # 四处 tsc --noEmit
# prettier：packages 与 docs 两处都要查（docs 里的表格 prettier 会重排）
node node_modules/prettier/bin/prettier.cjs --check "packages/**/*.{ts,tsx,md,css}" "docs/**/*.md"

# 单跑一个包 / 一个文件（包内 vitest，别用 npx）
# ⚠️ 必须**先 cd 进包**，不能从仓库根加 --root：highlight.test.ts 与 toc-block.test.ts
#    按 cwd 读 CSS，cwd 在包外时这两条会挂。
cd packages/core   && node node_modules/vitest/vitest.mjs run tests/local-image.test.ts
cd packages/ui     && node node_modules/vitest/vitest.mjs run tests/insert-image.test.tsx
cd packages/export && node node_modules/vitest/vitest.mjs run tests/html.test.ts

cargo check --manifest-path apps/desktop/src-tauri/Cargo.toml
pnpm build                                  # vite 产物体检
# ⚠️ 打包要链接：先 call "<VS Build Tools>\VC\Auxiliary\Build\vcvars64.bat"，或从 x64 Native
#    Tools 命令行跑；否则 link.exe 可能解析到 Git 的 GNU link（§3.19、§3.20）。本机已装。
pnpm tauri build                            # NSIS + MSI；2026-12-19 通过（§3.21）。首次 bundle 会从
                                            # GitHub 下 NSIS / WiX / nsis_tauri_utils.dll；下载超时按 §3.21 预置缓存
```

- ⚠️ **`npx` / `npm` 的 shim 在这台机器上是坏的** —— 所有工具都用上面这种绝对路径调用。
- vitest 是**包内**依赖；prettier / tsc 在**根** `node_modules`。
- **Bash heredoc 会二次反转义反斜杠** → 含转义的内容用文件工具写，别塞进 `python <<'PY'`。
- 文件写入工具会把内容里的反斜杠转义序列写成真实控制字符 → **内容里别放这种序列**，
  写完确认一下文件没混进 NUL。
- `git commit` 传多行信息用 `-F 文件`（PowerShell 的 here-string 语法在 Bash 里会炸）。

### 7.1 Git（public 仓库；新会话先看这一段）

- 分支 `main` 跟踪 `origin/main`（GitHub 上的 public 仓库）。交接时**工作区干净**；本地可能领先
  `origin/main`（这份交接的文档提交还没推送），以 `git status -sb` 为准。远端地址用 `git remote -v`
  看 —— **别把账号名或 token 抄进任何被提交的文件**。
- 起手三连：

```bash
git status -sb          # 应当没有未提交文件；[ahead N] 表示本地提交还没推送
git log --oneline -5    # 最上面是本文档的提交；代码基线见下
git remote -v           # 远端地址（只看，不写进仓库）
```

- **代码基线**：`98d7763`（2026-12-21 内置 Tauri 更新、签名与发布清单；§3.35）。之前的代码提交：
  `e929f3a`（启用生产 CSP、单独保留开发 CSP；§3.33）、`9a5334a`（生成并随安装器分发第三方 NOTICE；§3.31）、`1968346`（采用 MITNC-1.0 并随安装器分发；§3.30）、`a850126`（NSIS 卸载桌面快捷方式锁重试；
  §3.29）、`c74c279`（安装器主题刷新 + 自动首选非 C 盘目录；§3.28）、`1f2fc20`（Markdown 文件
  专属文档图标；§3.27）、`90ce9bf`（安装时文件关联与中文未命名；§3.26）、`b5671be`（盲测后的
  修复；§3.25）、`4a0392a`（真机报告后的修复；§3.24）、`035e0a5`（换折页 M↓ 图标；§3.23）、
  `78b6587`（定名一页如歌 / Pagelira；§3.22）、`d8d9aa3`（M6 切片 ⑧）；其他的提交都是文档：
  `675ecdc`、`0a88285`、`43c6866`、`488cf69`、`95425b2`、`66f07fc`、`40162db`、`f49ba27`、
  `eea7b04`、`cc0d466`、`e4fb49e`、`6c35697`、`92d301b`、`a6bd65f`、`b524fc3`、`d166765`、
  `eeeed08`、`faf5e7b`、`386c900`，以及本文件对应的那条（`git log -1`）。**⑨ 的打包已完成
  （§3.21）**；干净 VM 的安装、启动、打开样张、四种导出和卸载已在 §3.29 走完；MITNC、第三方
  NOTICE、README 截图与 ADR 同步、版本号决定、CSP 和更新分别在 §3.30–§3.35。剩下的是其余真机
  手测、GitHub Release 的实际上传与首次更新实机验收。
- **提交风格**：英文祈使句标题 + 空行 + 正文解释「做了什么 / 为什么 / 验收在哪」，与历史一致；
  末尾保留 `Co-Authored-By: Claude Code <noreply@anthropic.com>`。
- **提交前**：`git status --short` 只应包含预期文件；`git diff --check`；prettier 检查见上方。
  这个仓库按「一片一提交」走，不要把两片无关改动混进一个提交。
- **推送**不是提交的一部分 —— 本地提交完成后，先看用户是否要 push。
- **public 仓库**：提交信息、文档、注释、测试夹具里都不写本机绝对路径、token、密钥、账号。

---

## 8. 已知坑（照抄会踩）

- **jsdom 缺 API**：`document.elementFromPoint`、`Range.prototype.getClientRects`、
  `ClipboardEvent` 构造函数。前两个已在 `packages/core/tests/setup.ts` 里打了桩
  （`vitest.config.ts` 的 `setupFiles` 挂着）；剪贴板事件要手搓 `new Event("paste")` +
  `Object.defineProperty(event, "clipboardData", …)`。
  ProseMirror 的 `handleDrop` 会先调 `view.posAtCoords` → `elementFromPoint`，不打桩直接崩。
- **`openPath` 对已打开的路径只聚焦不重读** → 上一个测试用例的编辑会漏到下一个。
  每个用例开头先把 tab 关干净：
  `while (useEditor.getState().tabs.length > 0) useEditor.getState().closeTab(0);`
- **zustand 的 `getState()` 是快照** → 循环里要**每次重取**；拿一个 `const editor = getState()`
  然后 `while (editor.tabs.length)` 会**死循环**（今天真把测试跑挂了）。
- **`lib.rs` 是 CRLF，`fs.rs` 是 LF** → 打补丁时锚点的换行在 `lib.rs` 上匹配不上，
  要先用 `JSON.stringify` 看清那行长什么样再动。
- **Tauri IPC**：`invoke` 会把 `Uint8Array` 序列化成数字数组，Rust 侧直接收 `Vec<u8>`；
  但**返回**方向 `Vec<u8>` 有 `Raw` / `Json` 两种落法，所以要包一层 struct（`BinaryFileDto`）。
- **ProseMirror `someProp` 不合并 `handleDOMEvents`** —— 只带 `paste` / `drop` 的 plugin 永远轮不到，
  因为 Milkdown 的 preset-commonmark 已经占了这个槽。这就是为什么图片入口放在 host 的 capture 监听上。
- **golden 的 `singleTilde: false`**（GFM 关掉单波浪线）—— 别「顺手」打开，往返会红。
- **`tests/highlight.test.ts` 在整仓跑的时候会偶发超时**（实测：`colours the text by the language on
the fence` 报 `expected 0 to be greater than 0`，而单跑这个文件 386ms 就绿）。原因是 Shiki 的语法走
  `import()` 惰性加载，而那句断言在 `vi.waitFor` 里 —— **默认超时 1000ms**，整仓 36 个文件并行时不够。
  它是**预先就有的 flake，不是哪一片引入的**：重跑整仓即绿。要治就是给那一条 `waitFor` 显式加长
  超时（或把 Shiki 的预加载提到 `beforeAll`），别去改高亮实现。
- **ADR 的措辞与仓库的事实会分叉，动手前先核现场**：规划 M6 时一次就核出四处 —— i18n 其实早就
  做完了、拼写检查的通路**零调用方**、E2E 对着五个 ✅ 里程碑**从未跑过**、core 的 barrel 够不到
  remark 链。四处都是「文档说 A、代码是 B」，而**照着文档做会白做功**。核现场的成本是几条
  `grep` / `ls`，收益是整片工作不白做。
- **Vite 的 `?inline` 会把样式表里的 `url()` 改写掉**：拿 `katex/dist/katex.min.css?inline` 得到的是
  `url(/@fs/…)` 或构建产物的资源链接，而读导出页面的机器上没有那个构建 —— 要**原样**的文本就用
  `?raw`。同理 **`import.meta.glob` 进不去 `node_modules`**（实测 0 条），KaTeX 那 20 个字体只能一行行
  显式 import。两条都是「看起来更优雅的写法在这里恰好不成立」。
- **穿过平台边界的那一层最容易把文案丢掉**：`FileFilter.name` 是应用用 `t(...)` 要来的、读者会在原生
  对话框上看见的一句话，而 Rust 侧曾经给每个筛选器都写死 `"Markdown"`、`tauri.ts` 又把名字扔了 ——
  两边谁都没读它，症状是「插图时对话框说打开 Markdown 文件」（切片 ③ 修，ADR-0005 §3）。**平台适配器
  里的每个参数都问一句「谁在读它」**，答案不该是「没人」；而这一类**没有任何自动化看得见**，只有人眼
  能验收。
- **`pnpm add` 之后先删 Vite 的依赖缓存**：切片 ⑥ 加完 `docx`，所有渲染组件的 ui 测试都死在
  「Cannot read properties of null (reading 'useEffect')」—— 不是 React 版本冲突，也不是 hook 规则，
  是 Vite 依赖优化器拿着**加了新依赖之前**的图重跑了 React，两个模块实例各有一份 dispatcher。
  `rm -rf packages/*/node_modules/.vite` 之后即绿；干净 checkout / CI 不会遇到。排查时先删缓存再查代码。
- **Git 的 `link.exe` 会冒充 MSVC 的链接器**：Git for Windows 在 `usr\bin` 里带了一个 GNU
  coreutils 的 `link.exe`（建硬链接的工具）。PATH 上没有 MSVC 时，cargo 的链接阶段会调用它并报
  `link: extra operand … Try 'link --help'` —— 看起来像参数错误，其实是**找错了程序**。
  `cargo check` 不链接，所以一直绿；第一次 `pnpm tauri build` 才暴露。诊断用 `where.exe link.exe`
  与 `where.exe cl.exe`；修法是装 VS Build Tools 的 C++ 工作负载并从 Native Tools 命令行跑（§3.19）。
  本机已于 2026-12-09 装好，`cargo build --release` 与 `pnpm tauri build` 的链接阶段都已通过（§3.20）。
- **打包工具下载是环境缺口的第二层**：`pnpm tauri build` 的编译与链接通过后，第一次 bundle 会从 GitHub
  下载 NSIS 3.11、WiX 3.14（MSI 目标）以及 `nsis_tauri_utils.dll`（v0.5.3）到 `%LOCALAPPDATA%\tauri`。
  CLI 的下载器有全局超时，实测停在 `Verifying NSIS package` 后报 `timeout: global` —— 前端与 Rust 侧全绿，
  只是安装包没生成。缓存要放全（布局与哈希见 §3.21）：`NSIS`（含
  `Plugins\x86-unicode\additional\nsis_tauri_utils.dll`）与 `WixTools314`；**漏了那个 DLL 会被当成
  NSIS 目录不完整而删掉重下**，仍会撞超时。**别把这类失败当成打包配置写错了。**
- **中文 productName 会撞 WiX 的 1252 代码页**：NSIS 照常过，MSI 却在 `light.exe` 退出 311、
  `LGHT0311 ... code page '1252'`。Tauri 的 WiX 默认 `language: en-US` 存不下中文名；设
  `bundle.windows.wix.language: "zh-CN"`（2052 / 936）即可，NSIS 的 `languages` 同步设
  `["SimpChinese", "English"]`。MSI 文件名也随之变成 `..._zh-CN.msi`（§3.22）。
- **换图标后只跑 `pnpm tauri build` 不会重嵌 exe 图标**：tauri-build 的 `resource.lib` 还新鲜，`newmd.exe`
  继续用旧 icon。先 `cargo clean -p newmd --release` 再 build。NSIS 的安装 / 卸载程序图标另外要靠
  `bundle.windows.nsis.installerIcon` / `uninstallerIcon` 指定，否则一直是 Nullsoft 默认（§3.23）。
- **WebView2 不会替 iframe 打印，同步 command 里建窗口还会死锁**：`iframe.contentWindow.print()` 是
  空操作；要从顶层窗口 `window.print()`。Rust 里 `WebviewWindowBuilder::build()` 必须在
  `async fn` 命令（或非主线程）里调 —— 同步命令在主线程上会让窗口出来但事件循环卡死。`file:` URL 的
  子窗口在 WebView2 里白屏，最后用一次性 loopback server 送页（§3.24）。
- **`document.title` 在 WebView2 里不更新原生标题栏**：要 `getCurrentWindow().setTitle`
  （`core:window:allow-set-title`）；调用还要避开 bootstrap 前 `getPlatform()` 未注册的第一次
  render，否则 React 整壳空白（§3.24）。
- **Word 的 `w:rFonts` 只收一个 ≤31 字符的字体名**：把 CSS font-family 栈原样写进去是 Open XML SDK
  validator 的 4 个错，Word 会要求「修复」。取第一个具体 family（§3.24）。
- **查找面板包在 div 上，键盘处理不能用 `event.currentTarget` 认输入框**：currentTarget 是挂
  handler 的 wrapper，永远是同一个值 → Enter 全变 Replace。要看 `event.target`（§3.25）。
- **PDF 固定浅色、HTML 跟随编辑主题**：WebView2 打印预览不带深色背景却带浅色字；`exportPage`
  的 theme 参数只给 PDF 传 `light`（§3.25）。别把 `data-theme` 的 HTML 也强制成 light。
- **NSIS 的 `template` 是改过的 Tauri v2.12.0 副本**（`installer/installer.nsi`）：升级 Tauri
  时要重新同步上游再保留那两处本地改动；不要删 `installer/` 的三张图 / 模板（§3.25）。
- **安装器文件关联**：`bundle.fileAssociations` 只是声明；Tauri 模板的 `APP_ASSOCIATE` 本身不写
  `OpenWithProgids` / `RegisteredApplications`，而且打开的 exe 路径没带引号。自定义模板补了这些，
  并用 `HKCU\Software\pagelira\一页如歌\FileAssociation` 记勾选状态（§3.26）。Windows 8+ 的
  `FileExts\.md\UserChoice` 有哈希保护：已有默认（本机是 Typora）时安装器只能注册候选，不能替代
  用户在「设置 → 默认应用」里确认。
- **新建未命名文档名走 i18n**：`makeUntitled()` 用 `common.untitled`（中文「未命名」/ 英文
  `Untitled`）；无 i18n 的 core 单测回落英文 `Untitled`。别在别处再写死 `Untitled.md`（§3.26）。
- **`.md` 文件图标要用独立文档图标，不是 app 图标**：`icons/markdown-document.ico`（奶白折页 +
  墨蓝 M↓ 小徽章）；经 `bundle.resources` 进安装目录，NSIS 的 ProgID / Applications 与 MSI 的
  `一页如歌.md` / `.markdown` 的 `DefaultIcon` 都指它。MSI 需要自定义 WiX 模板（`installer/main.wxs`），
  且模板里 handlebar 前的反斜杠要写两个（§3.27）。
- **Windows Shell 不认全 PNG 条目的 ICO（至少这个场景如此）**：16–128 必须是 DIB/BMP，256 可用
  PNG；否则 `SHGetFileInfo` 回落成通用空白页，哪怕 `System.Drawing.Icon` 能读、注册表路径也正确。
  改过关联后扩展名图标可能还被缓存；重启 Explorer 或注销重登再验证。为绕过缓存，可用全新扩展名
  指向同一 ProgID 做 `SHGetFileInfo` 探针（§3.27）。
- **NSIS 的 `${GetDrives}` 回调在本模板里没跑到**（`HDD` / `ALL` 都没日志，诊断见 §3.28）；
  自动选盘改成显式 `D:`–`Z:` 循环 + `GetDriveTypeW` + `DriveSpace`。只跳过旧自动默认
  `%LOCALAPPDATA%\一页如歌`，用户自选目录不动；搬走后才删旧目录。
- **MUI 主题的改动**：`MUI_BGCOLOR` / `MUI_TEXTCOLOR` 要在 page 宏前定义；页眉位图底色必须跟
  `MUI_BGCOLOR` 一致（本轮 `F8F4EC`），否则白方块；`BrandingText` 改掉后不再显示 Nullsoft 页脚。
- **jsdom 的 iframe 对 `srcdoc` 是聋的**：给它设 `srcdoc`，`load` 会照常触发，但帧里**永远是空文档**
  （实测：`contentDocument.body.innerHTML === ""`）。所以「页面真的进了帧」只能断言 `srcdoc` 属性，
  不能断言解析后的内容；而 `print` 是可赋值的（`typeof` 是 function，调用会报 not implemented）——
  测试在这一层换掉它，正是应用与宿主之间的那道缝（§3.14）。
- **CodeMirror 的多选区是 opt-in，而且是静默的**：`EditorState.allowMultipleSelections` 没开时
  `applyTransaction` 会把 `tr.newSelection` 收敛成一个范围 —— **在造出这个范围的同一个 transaction
  里**。所以症状不是报错，是「手势没反应/只生效一半」（§3.8、ADR-0004 §1）。同类要先查的还有
  `tabSize` / `indentUnit` 这类 state facet：`Facet.define()` 出来的东西一律要有人 `.of()`。

---

## 9. 不要动什么

1. **不要改 golden 语料去迁就实现** —— 语料是规格，实现是实现。要改语料先说清语法为什么变。
2. **不要把引擎调用搬出 `packages/core/src/editor/`**，也不要在 UI 里 import 引擎包。
3. **不要「修」这些有意为之的行为**：
   - 换模式（`setMode`）必然重置撤销栈（引擎被整体换掉，ADR §2.9）；
   - `setContent()` 是文档替换，撤销历史随被替换的文档一起丢；
   - 打开文件 / 新建文档不弹「是否保存」（多标签下没有内容被丢弃）；
   - 状态栏在 WYSIWYG 里报的是**文档文本**的行列，不是源码行列（`changeWatcher` 注释写明了理由）。
4. **不要动 locale JSON 的结构**（两套 key 必须同构、按字母序），也不要在源码里塞裸文案。
5. **不要在这三类未选工作里顺手推进**：E2E/Playwright、§5.2 小修、§5.3 文档合规 ——
   除非用户明确改主意。**§4 的 7 项功能缺口已经全部收口，M6 的 ①–⑨ 号切片已走完
   （§3.11–§3.21）**：NSIS + MSI 安装包已产出（2026-12-19）。**真机验收还没做**（干净机器上装、
   启动、打开文件、四种导出、卸载 —— `RELEASE.md` §2 最后一条 / §4）。
6. **不要把本机绝对路径写进任何仓库文件**（public 仓库）。
