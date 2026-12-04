# ROUND3_I18N_REPORT —— 第三阶段：全界面汉化 + 语言切换 + 品牌改名

**仓库**：`jiunoop7-bit/brainotes`（fork）
**分支**：`feat/zh-CN-i18n`
**基线 commit**：`6d96499`（第二阶段的 i18n 骨架）
**本阶段范围**：已审计的全部用户可见界面文案接入 i18n；语言切换器；品牌 braiNOTES → LING Note

---

## 一、结论先行

| 项 | 结果 |
|---|---|
| 界面文案接入 i18n | **完成**。`svelte-check` 0 错误 0 警告；扫全仓 `.svelte`/`.ts`，除人名与法律正文外无残留硬编码 |
| 字典规模 | **491 键**，`en` 与 `zh-CN` 逐键对齐，占位符逐条校验一致 |
| 测试 | **238 通过 / 25 文件**（第二阶段结束时 231，本阶段新增 7） |
| 构建 | 通过，`build/` 250 文件 / 6.38 MB |
| 语言切换 | 默认 zh-CN；切换即时生效；刷新后保持 |
| 品牌改名 | 完成（浏览器标题、应用名、顶栏、`manifest.json`、法律页 chrome） |
| `.brainotes` 格式 | **未改动**（引擎、`src/lib/storage/file.ts` 零改动） |
| 25 条法律正文 | **按指令保留英文**，等待审定 |

---

## 二、文件数量统计（回答第二阶段遗留的第 4 项提问）

第二阶段报告里的文件计数口径不一致，这里给准数（`src/` 下）：

| 类别 | 数量 |
|---|---|
| `.svelte` 组件 | **57** |
| `.ts` 源文件（不含测试） | **83** |
| `.test.ts` 测试文件 | **25** |
| 本阶段改动 `.svelte` | **43** |
| 本阶段改动 `.ts` | **21** |

改动总计 **66 个文件，+1880 / −776 行**。

---

## 三、这一轮实际做了什么

### 3.1 把「标签」从数据层赶出去

之前 `tools.ts`、`paper.ts`、`pens.ts`、`pdf/layout.ts`、`commands.ts`、`stores/app.ts` 里都把英文标签当数据存着。
只要标签是数据，语言一换它就冻住。全部改成 `labelKey`：

| 文件 | 改动 |
|---|---|
| `editor/tools.ts` | `label` → `labelKey`（10 个工具） |
| `editor/paper.ts` | `PAPER_COLORS`、`PAGE_SIZES` 的 `label` → `labelKey` |
| `editor/pens.ts` | `PEN_TYPE_OPTIONS` 的 `label` → `labelKey`（5 种笔） |
| `pdf/layout.ts` | `PDF_LAYOUTS` 的 `label` → `labelKey`（3 种排版） |
| `editor/commands.ts` | 39 条命令 + 4 个分类 + `PAPER_STYLES` 改为 `buildCommands(visible, t)` 注入翻译函数；动态标题用 `{name}` 占位符 |
| `stores/app.ts` | `WORKSPACES` 的 `label` → `labelKey`；`MenuItem` 支持 `labelKey` + `labelVars` |

关键点：**`MenuItem` 保留 `label` 字段，但只给「数据型」标签用**（PDF 文件名之类）。
`Menu.svelte` 优先取 `labelKey`，两者都在时以键为准。这样用户内容永远不会被翻译。

### 3.2 全部组件接上 `$t`

43 个 `.svelte` 全部改完，含 `text`、`title`、`aria-label`、`placeholder` 四类属性。
`.ts` 模块（toast、命令、格式化）用 `tNow()` 逐次读取语言，不缓存。

`format.ts` 的 `timeAgo` / `countPages` 改为接收翻译函数作为参数 ——
这两个函数每次调用都要按当前语言出词，所以不能自己持有字典。

### 3.3 语言切换器

放在 **偏好设置 → 通用 → 界面语言**，复用已有的 `SelectField`，零新组件：

- 选项在自己语言里自称：`English` / `简体中文`
- 默认 `zh-CN`
- 切换即时生效，无需刷新
- 写进 `preferences.language`，随 `brainotes-preferences` 持久化

### 3.4 品牌改名

`braiNOTES` → **`LING Note`**：

- `app.html`：`<title>`、`og:site_name`、`og:title`、`twitter:title`、`description`、`og:description`、`keywords`、`<html lang>`
- `+page.svelte`：标签页标题跟随品牌与语言
- `TopBar.svelte`：顶栏品牌文字
- `static/manifest.json`：`name`、`short_name`、`description`
- `+error.svelte`：标题与返回链接
- 三个法律页的 chrome（导航 logo、页脚返回链接、页面标题）已改；**正文不动**

**未改**：`favicon.svg`（纯几何图形，无文字）、`og-image.png`（位图，含旧版式文字，属素材重制，不在本轮）。

### 3.5 收尾顺手修的

- `StatusBar` 移除因汉化失配的 `.heart` 样式（消除 1 条 warning）
- `bridge/connection.test.ts` 的 toast 断言原先写死英文；改为按当前语言取字典，测试不再绑死某一语种

---

## 四、验证证据

### 4.1 静态检查

```
svelte-check found 0 errors and 0 warnings
Test Files  25 passed (25)
     Tests  238 passed (238)
```

### 4.2 字典自校验（脚本）

```
en keys: 491 dups: none
zh keys: 491 dups: none
only en: none
only zh: none
placeholder mismatch: none
```

### 4.3 真实浏览器渲染（Edge 无头 + CDP）

首页可见文字，首访：

```
LING Note 笔记 学习 白板 资料库 导入 导出 就绪 制作者： Braian Plaku
```

切到 `en` 后：

```
LING Note 我的笔记 Notes Study Board PEN 2 2 2 2 18 size ... Ready page 1 of 1 mouse 0 items 75%
```

切回 `zh-CN`：与首态**逐字一致**（断言 `zh === back` 为 `true`）。

> `我的笔记` 在英文界面下仍是中文 —— 这是用户自己的笔记本名，属数据。
> 它原样保留，正是「用户内容不翻译」这条机制的现场证明。

### 4.4 偏好设置里的语言选择器

```
{ value: "zh-CN",
  aria: "界面语言",
  options: [ "en = English", "zh-CN = 简体中文" ] }
```

切到英文后，`localStorage['brainotes-preferences']` 写入 `"language":"en"`，重载后仍是英文界面。

### 4.5 构建

```
Wrote site to "build"   ✔ done
build/ 250 文件 / 6.38 MB
```

---

## 五、长文案处理（9 条超过 80 字符）

按指令**完整翻译，未截断**。分布与键名：

| 位置 | 键 | 处理 |
|---|---|---|
| `InputPrefs.svelte` | `input.finger-hint` | 完整译，保留「关闭时……开启后……」的对仗 |
| `InputPrefs.svelte` | `input.pressure-hint` | 完整译 |
| `InputPrefs.svelte` | `input.smoothing-hint` | 完整译（含「抬笔时再平滑一次」） |
| `InputPrefs.svelte` | `input.snap-hint` | 完整译 |
| `InputPrefs.svelte` | `input.ink-trail-hint` | 完整译（含「只有部分 Windows 浏览器支持」） |
| `InputPrefs.svelte` | `input.diagnostics-hint` | 完整译（含三项监测内容全部列出） |
| `InputPrefs.svelte` | `general.bridge-help` | 完整译（含「只经由 127.0.0.1」「?bridge」等细节） |
| `ToolsPrefs.svelte` | `tools.rail-hint` | 完整译（含「按住空格仍然可以」） |
| `Welcome.svelte` | `welcome.description` | 完整译 |

---

## 六、明确没做的（与指令一致）

| 项 | 状态 | 原因 |
|---|---|---|
| 25 条法律正文 | 保留英文 | 等审定 |
| `.brainotes` 扩展名 | 保留 | 指令明令 |
| 文件格式 / JSON 结构 | 未动 | 指令明令 |
| `src/lib/engine/` | 零改动 | 安全边界 |
| `src/lib/storage/file.ts` | 零改动 | 安全边界 |
| Canvas / Pointer Events | 零改动 | 安全边界 |
| 第三方 i18n 依赖 | 未引入 | 零新依赖约束 |
| `og-image.png` | 未替换 | 需重制素材 |
| 内部协议错误（`error.file.*`） | 保留英文 | 不展示给用户 |

---

## 七、已知未做但值得下一轮处理

1. **`og-image.png` 与 favicon**：图片内还是旧品牌版式，改名后与页面不一致。
2. **25 条法律正文**：审定后一次性接入，键名预留为 `legal.privacy.*` / `legal.terms.*` / `legal.imprint.*`。
3. **`meta keywords`**：内容已换中文，但多数搜索引不再读取，属历史遗留。
4. **`?bridge` 的引导提示**：`toast.bridge.permission` 已译，但它出现的条件（公网访问）在本地难复现，仅做了字典级校验。

---

## 八、改动清单（66 文件）

**字典与测试**：`i18n/en.ts`、`i18n/zh-CN.ts`、`i18n/i18n.test.ts`
**数据层标签**：`editor/tools.ts`、`editor/paper.ts`、`editor/pens.ts`、`pdf/layout.ts`、`editor/commands.ts`、`stores/app.ts`、`format.ts`
**toast 与模块**：`bridge/connection.ts`、`bridge/tex.ts`、`editor/canvas.ts`、`editor/exports.ts`、`editor/images.ts`、`editor/library.ts`、`editor/notebook-file.ts`、`editor/pdfs.ts`、`editor/present.ts`、`editor/references.ts`
**组件（43）**：TopBar、ToolRail、OptionsBar、LeftPanel、RightPanel、PanelTabs、PagesPanel、NotebooksPanel、StatusBar、Welcome、CommandPalette、Menu、Dialog、Toast、DropOverlay、CanvasArea、5 个 prefs、6 个对话框、9 个 options、2 个 reference
**路由与静态**：`app.html`、`+page.svelte`、`+error.svelte`、privacy/terms/imprint 的 chrome、`static/manifest.json`
**测试**：`bridge/connection.test.ts`
