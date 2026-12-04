# LING Note 简体中文版 · 第一阶段基线报告

- 生成时间：2026-12-05
- 执行方：DSH（本鱼）
- 分支：`feat/zh-CN-i18n`
- 状态：**第一阶段完成，等待 GPT 审核后再进入大规模修改**

---

## 一、Fork 与仓库

| 项 | 值 |
|---|---|
| 上游仓库 | https://github.com/swimmingbrain/brainotes |
| Fork 仓库 | https://github.com/jiunoop7-bit/brainotes |
| 上游 main HEAD | `6682d3279ca95a802400148470a97bd0cdb54eb3` |
| Fork main HEAD | `6682d3279ca95a802400148470a97bd0cdb54eb3` |
| 本地工作副本 | `ling-note-cn/` |
| 开发分支 | `feat/zh-CN-i18n`（基于 6682d32，工作区干净） |
| 上游 HEAD 提交时间 | 2026-10-12T22:53:09Z |
| 许可证 | MIT（Copyright (c) 2026 Braian PLAKU） |

remote 配置：
- `origin` → `https://github.com/jiunoop7-bit/brainotes.git`
- `upstream` → `https://github.com/swimmingbrain/brainotes.git`

---

## 二、技术架构（实测）

| 项 | 实测值 |
|---|---|
| 框架 | SvelteKit 2.70.3 + Svelte 5.57.1（runes 模式） |
| 语言 | TypeScript 5.9.3 |
| 构建 | Vite 6.4.3 + `@sveltejs/adapter-static` 3.0.10 |
| 样式 | Tailwind CSS 4.3.3 |
| 包管理 | pnpm 9.15.9（`pnpm-lock.yaml`） |
| Node 要求 | `>=20`，本机实测 v26.13.1 |
| 测试 | Vitest 4.1.11 + `fake-indexeddb` |
| 输出模式 | `prerender = true` 全静态，`fallback: 404.html` |
| 部署 | GitHub Pages（`.github/workflows/deploy.yml`） |

源码规模：`.ts` 103 文件 / 14,838 行；`.svelte` 57 文件 / 7,094 行。

---

## 三、i18n 现状：**从零开始**

**结论：上游没有任何国际化设施。**

- 无 `i18n` / `locale` / `translation` 模块
- 无语言资源文件
- 无语言切换 UI
- `src/app.html` 硬编码 `<html lang="en">`
- `Preferences` 接口无 `language` 字段

现有「翻译类」搜索命中全部是 Canvas API：`ctx.translate(...)`、`transform: translateX(...)`。

### 文案分布（硬编码总数）

| 位置 | 数量 |
|---|---|
| `.svelte` 模板内（文本 / title / aria-label / placeholder） | 185 处，涉及 39 个文件 |
| `.ts` 中的 label 等（tools / commands / pens / paper / app / pdf） | 32 处，涉及 6 个文件 |
| 合计 | **约 217 处** |

`.ts` 明细：

| 文件 | 数量 | 内容 |
|---|---|---|
| `src/lib/editor/tools.ts` | 10 | 工具名（Lasso select / Pen / Highlighter / Eraser / Shape / Text / Image / Snip / Laser / Hand） |
| `src/lib/editor/commands.ts` | 8 | 命令面板 label + `PAPER_STYLES` 4 项 |
| `src/lib/editor/pens.ts` | 5 | 笔型名（Ballpoint / Fountain / Marker / Pencil / Highlighter） |
| `src/lib/editor/paper.ts` | 4 | 纸张相关 |
| `src/lib/stores/app.ts` | 3 | `WORKSPACES`（Notes / Study / Board） |
| `src/lib/pdf/layout.ts` | 3 | PDF 布局选项 |

最重的 `.svelte`：`TopBar.svelte` 24、`privacy/+page.svelte` 18、`terms/+page.svelte` 13、`PdfReader.svelte` 10、`PensPrefs.svelte` 9、`GeneralPrefs.svelte` 9、`PdfDialog.svelte` 8、`Welcome.svelte` 7。

---

## 四、字体现状（中文字体需处理）

`src/app.css`：

```css
--font-ui: 'Inter', system-ui, -apple-system, sans-serif;
--font-editor: 'JetBrains Mono', monospace;
--font-brand: 'Instrument Serif', serif;
```

`Inter` / `JetBrains Mono` 均不含中文字形，`Instrument Serif` 也不含。
**不改字体栈，中文界面会全部回落到系统默认字体，视觉上无衬线感断裂。**
方案：在 `--font-ui` 与 `--font-editor` 尾部追加中文栈（`"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif`），不改动英文优先级。

---

## 五、测试基线（实测，全部真实执行）

| 命令 | 结果 |
|---|---|
| `pnpm install --frozen-lockfile` | ✅ 完成 7.7s，无 lock 变更 |
| `pnpm test` | ✅ **24 个测试文件 / 204 个测试全部通过**，1.38s |
| `pnpm check` | ✅ **0 errors, 0 warnings** |
| `pnpm build` | ✅ 构建成功，写出 `build/`，248 文件 / 6.33 MB |

已有测试覆盖：engine（pen / laser / camera / history / hit / smooth / snap / stroke / text / tiles / transform）、export（jpeg / ops）、pdf（dark / layout / queue / reader / shots）、storage（file / storage）、stores（preferences）、bridge（commands / connection）、editor（paper）。

**`preferences.test.ts` 已存在且含 15 个用例** —— 这是加 `language` 字段后必须回归的关键测试。

CI（`.github/workflows/check.yml`）在非 main 分支 push 时会跑：`pnpm check` → `pnpm test` → `pnpm build`。

### 本地预览

`pnpm preview` 在后台 job 中未成功监听端口（工具环境限制），改为直接验证静态产物：`build/index.html` 存在，4,226 字节，`build/` 下 248 个文件完整。**这不影响构建有效性，构建本身已通过。**

---

## 六、绝对不能破坏的部分（对应源码位置）

| 保护项 | 位置 |
|---|---|
| Canvas 绘图引擎 | `src/lib/engine/`（含 tools / view / tiles / history） |
| Pointer Events 触控 | `src/lib/engine/tools/pen.ts`、`src/lib/ui/CanvasArea.svelte` |
| Apple Pencil 输入 | `src/lib/engine/tools/pen.ts`（pressure 处理） |
| 撤销/重做 | `src/lib/engine/history.ts` |
| 多页面/多笔记本 | `src/lib/ui/PagesPanel.svelte`、`NotebooksPanel.svelte`、`src/lib/editor/library.ts` |
| IndexedDB 持久化 | `src/lib/storage/` |
| PDF / 图片 / 附件 | `src/lib/pdf/`、`src/lib/ui/reference/PdfReader.svelte`、`ImageReader.svelte` |
| `.brainotes` 导入导出 | `src/lib/storage/file.ts`、`src/lib/export/` |

**这些路径在汉化中一律只读，不做任何改动。** 翻译只触碰「文案字符串」和「语言状态」。

---

## 七、建议的实施方案（待 GPT 审核）

1. **新建 `src/lib/i18n/`**：`types.ts`（key 联合类型）、`en.ts`、`zh-CN.ts`、`index.ts`（store + `t()` 函数 + 类型安全取键）。
2. **`Preferences` 增 `language: 'en' | 'zh-CN'`**，默认 `'zh-CN'`（首次进入中文版默认中文），走既有 `mergePreferences` 白名单机制，`preferences.test.ts` 增补用例。
3. **把 `.ts` 里的 label 抽成 key**：`tools.ts`、`pens.ts`、`commands.ts`、`app.ts`、`paper.ts`、`pdf/layout.ts` 改为返回 key，由消费端 `t()`。
4. **逐个 `.svelte` 替换** 185 处，按文件分组提交，每组跑一次 `check + test`。
5. **语言切换入口**：放进 `PreferencesDialog` 的 General 分页（复用 `SelectField`）。
6. **字体栈**在各语言下追加中文回退（见第四节）。
7. **`app.html`** 的 `lang` 属性随语言动态设置（SSR 静态预渲染下需在客户端 `onMount` 同步）。

**不做的事**：不新建 i18n 第三方依赖（保持零新增依赖），不改工程结构，不重写任何引擎。

---

## 八、风险与待决事项

| # | 风险 | 说明 |
|---|---|---|
| 1 | **`.brainotes` 兼容性** | 该格式若内含英文标签字段，翻译不得改动序列化结构。需先审 `storage/file.ts` |
| 2 | **隐私政策 / 条款页** | `privacy`、`terms`、`imprint` 共 37 处文案，属法律文本翻译，措辞需 GPT 审定，不能机器直译 |
| 3 | **中文断行与宽度** | 顶栏按钮、工具提示在中文下宽度变化，需实测布局 |
| 4 | **`prerender` 与语言默认值** | 全静态预渲染下首屏 HTML 是英文；中文默认需客户端接管，可能有闪动 |
| 5 | **`preferences.version` 迁移** | 加 `language` 字段时是否升 version、旧用户默认值如何定，需决策 |

---

## 九、部署方案（未执行，等审核）

- 上游用 GitHub Pages + `deploy.yml`。
- Fork 后可直接复用该 workflow，推到 `jiunoop7-bit/brainotes` 的 `main` 即触发。
- 预计网址：`https://jiunoop7-bit.github.io/brainotes/`
- **当前部署未做，`main` 未推送，按执行令要求等待 GPT 审核。**

---

## 十、本轮实际执行清单

```
gh repo fork swimmingbrain/brainotes --clone=false   → 成功
git clone https://github.com/jiunoop7-bit/brainotes.git ling-note-cn
git remote add upstream https://github.com/swimmingbrain/brainotes.git
git fetch upstream                                   → upstream/main 建立
git checkout -b feat/zh-CN-i18n                      → 成功
corepack prepare pnpm@9 --activate                   → 9.15.9
pnpm install --frozen-lockfile                       → 成功
pnpm test                                            → 204 passed
pnpm check                                           → 0 errors, 0 warnings
pnpm build                                           → 成功，build/ 248 文件
```

未执行：任何源码修改、任何提交、任何推送、任何部署。
