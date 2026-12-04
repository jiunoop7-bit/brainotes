# 第二轮报告 · i18n 骨架与字体栈

- 日期：2026-12-05
- 分支：`feat/zh-CN-i18n`
- 范围：**仅基础设施**。未替换任何组件文案，未添加语言选择 UI，未部署。

---

## 一、修改文件清单

| 文件 | 类型 | 说明 |
|---|---|---|
| `src/lib/i18n/types.ts` | 新增 | Locale 类型、字典类型、翻译与校验函数 |
| `src/lib/i18n/en.ts` | 新增 | 英文基准字典，205 键 |
| `src/lib/i18n/zh-CN.ts` | 新增 | 简体中文字典，205 键，`satisfies Record<Key,string>` |
| `src/lib/i18n/index.ts` | 新增 | 响应式 `t` store、`tNow()`、`translateIn()` |
| `src/lib/i18n/i18n.test.ts` | 新增 | 14 个测试 |
| `src/lib/stores/preferences.ts` | 修改 | 加 `language` 字段 + 校验回退 |
| `src/lib/stores/preferences.test.ts` | 修改 | 新增 5 个测试 |
| `src/app.css` | 修改 | 字体栈加 CJK 回退 |

未触碰：所有 `.svelte` 组件、`src/lib/engine/`、`src/lib/storage/file.ts`、法律文本。

---

## 二、`.brainotes` 格式复核（GPT 要求）

`src/lib/storage/file.ts` 实测：

```ts
export const FORMAT = 'brainotes';
export const VERSION = 1;

interface Manifest {
  format: string;
  version: number;
  assets: AssetEntry[];   // { id, kind, name, type, w?, h?, pageCount?, file }
}
```

**确认：是 zip 包，内含 `manifest.json` + `notebook.json` + 每页一个 JSON + 原样资产文件。JSON 里有 `format`、`version`、`assets[].name`、`id` 等结构字段。**

本轮**完全未触碰**该文件。翻译只作用于界面显示层，`manifest.json` 的 `format`/`version` 和 `assets[].name` 一律不动。

`file.ts` 里 4 条 `FileFormatError` 文案（`not a zip file` 等）已在字典中预留 `error.file.*` 键，**但本轮未替换**，因为改它们要动 `file.ts`，本轮禁止。

---

## 三、字典类型设计

```ts
export type Locale = 'en' | 'zh-CN';
export type Dict = Record<string, string>;
export type Vars = Record<string, string | number>;
```

三层约束：

1. **`en.ts`** 用 `satisfies Dict` 收口，导出 `export type Key = keyof typeof en`。
2. **`zh-CN.ts`** 用 `satisfies Record<Key, string>` 收口 —— **少一个键编译就报错，多一个键也报错**。
3. **`i18n.test.ts`** 运行时再验一遍：`missingKeys`、`extraKeys`、空值、占位符一致性、以及"中文确实不是英文原文"。

占位符约定：`{name}`，由 `translate()` 用 `Vars` 填充。用户内容（笔记名、页名、文件名、ID、正文）**一律走占位符**，绝不拼进翻译串。

**为什么预留 205 个键而不是只留骨架**：审计出应用界面唯一文案 188 条 + 法律页 25 条。205 键已覆盖应用界面的绝大部分，下一轮替换组件时不用反复扩字典。

---

## 四、语言状态与持久化设计

**存在 `Preferences` 里，跟其他偏好同一套机制。**

```ts
export interface Preferences {
  // ...
  language: Locale;   // 新增
}
```

- 默认值：`language: DEFAULT_LOCALE`（`'zh-CN'`）。
- 校验：`if (!isLocale(merged.language)) merged.language = defaults.language;`
- **不升 `version`**：`version` 语义是"默认笔/纸张的取值代数"，加语言与该语义无关；旧配置缺 `language` 时 `pick()` 会自动带出默认值，再经 `isLocale` 兜底，无需迁移步骤。

实测的三种情况：

| 存储内容 | 结果 |
|---|---|
| 无 `language`（旧安装） | `'zh-CN'` |
| `'en'` / `'zh-CN'` | 原样保留 |
| `'zh'`、`'zh-TW'`、`'EN'`、`''`、`0`、`null`、`{}`、`[]` | 一律 `'zh-CN'` |

**运行时切换不缓存**：

- `t` 是 `derived(preferences, ...)`，每次偏好变化重新生成闭包，组件里 `$t('tool.pen')` 立即更新。
- `tNow()` 每次调用 `get(preferences).language`，供 `.ts` 模块（toast、命令回调）使用。
- 没有任何模块级 `let currentLocale = ...` 的缓存。

---

## 五、中文字体回退方案

`src/app.css` 改动：

```diff
-  --font-ui: 'Inter', system-ui, -apple-system, sans-serif;
-  --font-editor: 'JetBrains Mono', monospace;
+  --font-ui:
+    'Inter', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC',
+    'Noto Sans CJK SC', 'Source Han Sans SC', 'WenQuanYi Micro Hei', system-ui,
+    -apple-system, sans-serif;
+  --font-editor:
+    'JetBrains Mono', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC',
+    'Noto Sans CJK SC', 'Source Han Sans SC', 'WenQuanYi Micro Hei', monospace;
```

**关键点：通用关键字 `sans-serif` / `monospace` 必须放在 CJK 家族之后。** 放前面会让浏览器先用通用族匹配，中文直接落到系统默认，PingFang / YaHei 根本轮不到。

英文优先级不变：`Inter` 与 `JetBrains Mono` 仍在首位，英文视觉零变化。CJK 字体只接管拉丁字体没有的字形。

---

## 六、测试结果（真实执行）

### `pnpm test`

```
Test Files  25 passed (25)
     Tests  223 passed (223)
  Duration  1.29s
```

基线 204 → 现在 223（新增 14 个 i18n 测试 + 5 个 preferences 测试）。

新增测试覆盖：

| 测试 | 验证什么 |
|---|---|
| `every English key is covered in zh-CN` | 无遗漏键 |
| `zh-CN does not invent keys English lacks` | 无多余键 |
| `no entry is empty or whitespace-only` | 无空值 |
| `a placeholder in English exists in every language` | 占位符一一对应 |
| `zh-CN actually differs from English where it should` | 中文真的是中文（8 个语言中性键白名单） |
| `accepts/rejects locale` | `isLocale` 边界 |
| `toLocale falls back to the default` | 非法值回退 |
| `reads the requested locale` / `fills placeholders` / `leaves an unknown placeholder alone` / `falls back to English` / `returns the key itself` | `translate()` 全部路径 |
| `rebuilding the translator with another locale changes the output` | 运行时切换真的生效 |
| `starts on Simplified Chinese` / `fills an old install` / `keeps a language the user picked` / `falls back for a stray value` / `does not move the version` | Preferences 五条 |

### `pnpm check`

```
svelte-check found 0 errors and 0 warnings
```

### `pnpm build`

```
> Using @sveltejs/adapter-static
  Wrote site to "build"
  ✔ done
```

---

## 七、文案统计复核（GPT 要求重新检查）

**上一轮报的 217 是低估的，实际 237 处（出现次数）/ 213 条（唯一文本）。**

上一轮漏掉了 `title=` 与 `aria-label=` 里的无障碍标签 —— 上一轮只用了粗正则统计"看起来像文案"的片段，没有区分属性名。

### 精确分类（出现次数）

| 类型 | 出现次数 | 唯一文本 |
|---|---:|---:|
| 模板文本节点 | 81 | 43 |
| `title=` 属性 | 45 | 41 |
| `aria-label=` 属性 | 43 | 38 |
| `placeholder=` 属性 | 1 | 1 |
| `.ts` 里 `label:` 字段 | 34 | 33 |
| `.ts` 里 `addToast(` 调用 | 33 | 32 |
| **合计** | **237** | **213** |

### 按归属拆分（唯一文本）

| 归属 | 条数 |
|---|---:|
| 应用界面 | 188 |
| 法律页（privacy 13 / terms 8 / imprint 4） | 25 |
| **合计** | **213** |

### 回答 GPT 逐项点名

| GPT 问的 | 是否遗漏 | 实况 |
|---|---|---|
| 命令面板 | **上一轮漏了大量** | `commands.ts` 有 **39 个** `c(...)` 命令（Notebook 14 / Pages 5 / Edit 10 / View 10），每个带 label + category。上一轮只数了 8 个 `label:` 字段（`PAPER_STYLES` 4 条 + 菜单 3 条等），命令本身的文案是 `c('id','Label','Category',...)` 形式，正则没有覆盖 |
| 菜单 | 上一轮漏 | `notebookMenu` 的 `Rename`/`Delete`，`WORKSPACES` 的 `Notes`/`Study`/`Board` |
| Toast | 上一轮完全没算 | 33 处调用，其中 12 处是模板串带插值 |
| 错误提示 | 上一轮没算 | `FileFormatError` 4 条 + `commands.ts` 里 8 条 `throw new Error(...)`（后者是 bridge 内部错误，未在 UI 直接显示） |
| 动态标题 | **不存在** | 全仓无 `document.title =`，`title` 全部是 HTML 属性 |
| 无障碍标签 | **上一轮完全漏掉** | 43 处 `aria-label`，含 `Close`/`Zoom in`/`Paper style`/`Legal` 等 |

### 命令面板的真实规模

`commands.ts` 有 39 条命令，分布在 4 个类别（Notebook 14 / Pages 5 / Edit 10 / View 10）。字典里已全部预留 `command.*` 键。

### 长描述文本（最易漏）

9 条超过 80 字符的说明文字，全在 `InputPrefs.svelte`（7）、`ToolsPrefs.svelte`（1）、`Welcome.svelte`（1）。这些是真正的段落级翻译，不是单词替换，已记入待办。

---

## 八、本轮未做的（按指令）

- 未替换任何 Svelte 组件文案 —— 界面现在仍是全英文。
- 未添加语言选择 UI。
- 未修改 `src/lib/engine/`、`src/lib/storage/file.ts`、法律文本。
- 未部署，未合并 main。

---

## 九、风险提示

| # | 风险 | 说明 |
|---|---|---|
| 1 | **命令面板文案抽象方式** | `c(id, label, category, ...)` 的 label 是字符串字面量，改成 `tNow('command.xxx')` 会让命令在切换语言时不刷新（因为 `buildCommands` 在 `$derived` 里，语言变了会重建，这个没问题）。但 `commands.test.ts` 直接断言 label 文本，需要同步改 |
| 2 | **`aria-label` 的动态值** | 部分 `aria-label` 含插值（如 `aria-label="{style.label} paper"`），翻译时要保留插值结构 |
| 3 | **法律文本 25 条** | 不能机翻，需要 GPT 给审定稿 |

---

## 十、下一步建议

顺序：
1. 先改 `.ts` 层的 label（tools / pens / commands / paper / pdf-layout / app），改完立刻 `test + check`，因为这一层有现成测试守着。
2. 再改 `TopBar.svelte`（24 处，最集中）。
3. 逐个组件推进，每组一次 `test + check`。
4. 最后加语言切换 UI（`GeneralPrefs.svelte`，用现成的 `SelectField`）。
5. 法律页单独一轮，等审定稿。

等待 GPT 审核。
