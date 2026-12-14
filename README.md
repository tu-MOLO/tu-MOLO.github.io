# Molo 博客 · 星落手记

Source Repository for tu-molo.github.io

MOLO 个人博客 [tu-molo.github.io](https://tu-molo.github.io/) 的源码仓库：Markdown 文章、前端界面与站点场景都在这里，构建与发布由本仓库的 GitHub Actions 完成。

> **说明**：本仓库同时承担源码与发布职责，不再区分源码仓库和发布仓库。构建产物 `dist/` 不进入版本控制，由 Actions 在云端生成后作为 Pages artifact 直接部署。

![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white) ![Markdown-it](https://img.shields.io/badge/markdown--it-14-000000) ![Deploy](<https://img.shields.io/badge/deploy-GitHub%20Pages-222222?logo=github&logoColor=white>) ![License](https://img.shields.io/badge/license-MIT-blue)

---

## 项目简介

- **站点定位**：MOLO 的个人博客，记录自己动手做的项目与技术笔记。
- **目标读者**：站点作者本人；以及想参考「无依赖构建 + 纯静态前端 + GitHub Pages 发布」这条链路的人。
- **内容分类**：目前 7 篇文章，统一使用「个人项目」标签；页面包括首页、手记列表、标签索引、关于与站内搜索。
- **项目状态**：持续更新中。推送到 `main` 后由 Actions 自动构建发布，也可手动触发。
- **写作约定**：文章为单个 Markdown 文件，一级标题即文章标题，可选同名 JSON 补充日期、标签与封面。

站点是单页结构 + hash 路由：首页是 three.js 绘制的湖畔场景，向下翻阅进入手记列表，阅读、标签、关于与搜索都在同一页面内切换。

---

## 内容与功能特性

### 文章内容

当前收录的七篇项目记录（`posts/`）：

| 文章               | 一句话说明                                           |
| ------------------ | ---------------------------------------------------- |
| AI 培智教学平台    | 面向培智学校教师的本地自托管 IEP（一人一案）全栈系统 |
| 配色工作台         | 无后端的配色审查、无障碍检测与修复单页应用           |
| ESP-Hi 集群控制台  | 局域网自动发现、多机同控与动作编排的机器狗控制台     |
| 衡鉴               | 合同风险审查 Agent：自己查法条，结论钉回原文位置     |
| 岭南丝竹 · 工尺谱 | 零采样物理建模的民乐交互系统，覆盖「听辨谱奏」       |
| 论文批量下载 Skill | 从清单到 PDF 文献库的批处理与完整性审计              |
| 青智方舟           | 3–8 年多情景现金流仿真与决策建议                    |

### 站点能力

- **场景渲染**：首页提供 three.js WebGL 3D 湖畔与 Canvas 2D 手绘两套画面，可一键切换；3D 不可用时自动退回 2D。
- **昼夜时序**：白天、傍晚、夜晚三个时段，联动场景配色与光照，选择保存在 `localStorage`。
- **导航结构**：hash 路由（`#archive`、`#post/<id>`、`#tags`、`#about`），切换无刷新，链接可直接分享。
- **阅读体验**：阅读进度条、阅读时长估算、封面图、标签聚合与标签筛选。
- **站内搜索**：标题、标签与正文全文匹配，快捷键 `/` 呼出。
- **其他交互**：全屏切换、背景音乐开关、方向键切换时段，并适配 `prefers-reduced-motion`。

---

## 技术栈

| 部分          | 选型                                                                              |
| ------------- | --------------------------------------------------------------------------------- |
| 构建          | Node.js 24 + 手写 `build.mjs`，无 npm 依赖                                      |
| Markdown 渲染 | [markdown-it](https://github.com/markdown-it/markdown-it)（`vendor/` 内置，MIT） |
| 前端          | 原生 JavaScript + CSS，无框架、无打包器                                           |
| 3D 场景       | [three.js](https://threejs.org/)（`site/three.min.js` 本地引入，MIT）            |
| 2D 场景       | Canvas 2D                                                                         |
| 托管          | GitHub Pages（GitHub Actions 构建部署）                                           |

> 构建时只依赖 Node.js 标准库，克隆仓库后无需 `npm install`。

---

## 目录结构

| 路径                            | 用途                                                               |
| ------------------------------- | ------------------------------------------------------------------ |
| `posts/`                      | 文章源文件，一篇一个 `.md`，可选同名 `.json` 元数据            |
| `about.md`                    | 关于页正文，不进入文章列表                                         |
| `site/`                       | 站点外壳：`index.html`、样式、场景脚本、`three.min.js`         |
| `vendor/`                     | 内置的 markdown-it 与第三方许可                                    |
| `build.mjs`                   | 构建脚本：解析文章、渲染 HTML、生成 `content.js`、产出 `dist/` |
| `dist/`                       | 构建产物，已在 `.gitignore` 中                                   |
| `site/content.js`             | 构建生成的文章数据，已在 `.gitignore` 中                         |
| `.github/workflows/pages.yml` | 构建并部署到 GitHub Pages                                          |

---

## 本地运行

需要 **Node.js 24**。

```bash
node build.mjs
```

产物输出到 `dist/`，直接用浏览器打开 `dist/index.html` 即可预览，不需要启动本地服务器。

文章有改动后必须重新执行一次构建，页面只读取构建生成的 `site/content.js`。

---

## 写作 / 发布流程

### 新建文章

在 `posts/`（或其子目录）新建 Markdown 文件：

- **标题**：文件第一行的一级标题即文章标题。
- **元数据**：可选同名 JSON，字段为 `title`（字符串）、`date`（`YYYY-MM-DD`）、`tags`（字符串数组）、`cover`（相对图片路径或 HTTPS URL）。
- **封面**：未指定 `cover` 时，正文第一张图片自动作为封面。
- **图片**：使用同目录相对路径，构建时会自动改写为发布路径。
- **子目录**：仍兼容 `README.md` + `meta.json` 的写法。
- **限制**：支持围栏代码、表格与删除线；原始 HTML 会被转义显示。整个 `posts/` 目录都会公开发布，不要放入草稿或隐私内容。

### 构建与发布

1. 修改文章或前端文件后，先本地执行 `node build.mjs` 检查效果。
2. 提交并推送到 `main`。
3. Actions 中的 `Pages` 工作流自动执行构建，上传 `dist/` 并部署。
4. 也可在 Actions → `Pages` → Run workflow 手动触发。

首次使用需在仓库 Settings → Pages → Source 中选择 **GitHub Actions**。

---

## 部署

- **线上站点**：[https://tu-molo.github.io/](https://tu-molo.github.io/)
- **仓库**：[https://github.com/tu-MOLO/tu-MOLO.github.io](https://github.com/tu-MOLO/tu-MOLO.github.io)

工作流使用 `github-pages` 环境，权限为 `contents: read`、`pages: write`、`id-token: write`，并以 `pages` 并发组串行执行。构建结果通过 `actions/upload-pages-artifact` 与 `actions/deploy-pages` 直接发布，因此无需维护 `gh-pages` 分支，也不需要提交 `dist/`。

---

## 联系

- GitHub：[@tu-MOLO](https://github.com/tu-MOLO)
- 站点：[tu-molo.github.io](https://tu-molo.github.io/)

---

## 许可证 / 版权

- **本仓库代码**：MIT，见根目录 `LICENSE`。
- **文章内容**：除特别注明外均为本人原创，转载请署名并附原文链接。
- **第三方依赖**：markdown-it（MIT，见 `vendor/LICENSE`）与 three.js（MIT，见 `site/three-LICENSE.txt`）遵循各自的开源协议。

---

Made with ❤️ by Molo
