# tu-MOLO.github.io

GitHub Pages Publishing Repository for tu-molo.github.io

张昊（MOLO）个人博客 [tu-molo.github.io](https://tu-molo.github.io/) 的 GitHub Pages 发布仓库，只承载构建部署工作流，站点源码在 `hugo-main`。

> **注意**：本仓库不是站点源码仓库，也不提交构建产物。修改文章、主题或站点配置请到 [tu-MOLO/hugo-main](https://github.com/tu-MOLO/hugo-main)；请勿直接修改本仓库的发布配置。

![Hugo](https://img.shields.io/badge/Hugo-0.168.0%20extended-FF4088?logo=hugo&logoColor=white) ![Theme](https://img.shields.io/badge/theme-Stack-6C5CE7) ![Deploy](https://img.shields.io/badge/deploy-GitHub%20Pages-222222?logo=github&logoColor=white) ![License](https://img.shields.io/badge/license-%E6%9C%AA%E5%A3%B0%E6%98%8E-lightgrey) ![Theme License](https://img.shields.io/badge/theme%20license-GPL--3.0--only-blue)

---

## 项目简介

- **站点定位**：张昊（MOLO）的个人博客，主要记录自己动手做的项目和一些技术笔记，第一版上线于 2025 年 4 月。
- **目标读者**：阅读站点的访问者，以及需要了解 GitHub Pages 发布链路的维护者。
- **内容分类**：文章统一归入「项目」分类；站点提供归档、关于、友链和全站搜索。
- **仓库职责**：保存 Pages 发布工作流与 `.nojekyll`，不保存 Markdown 原文、主题配置或构建后的静态文件。
- **项目状态**：持续更新，源码推送后按每日定时任务同步，也可手动触发发布。

站点由 [tu-MOLO/hugo-main](https://github.com/tu-MOLO/hugo-main) 的 `main` 分支构建生成，发布过程完全由 GitHub Actions 完成。

---

## 内容与功能特性

### 站点内容

目前收录的项目记录：

- **AI 培智教学平台**：面向特殊教育的个别化教育计划工作台，FastAPI + React 全栈
- **岭南丝竹工尺谱**：用 Web Audio 做零采样物理建模的民乐交互系统
- **ESP-Hi 集群控制**：ESP-Hi 机器狗的局域网集群控制、动作编排与舵机校准
- **论文批量下载工具**：按 DOI / 题名批量抓取开放获取论文并整理命名

### 站点页面

- [归档](https://tu-molo.github.io/archives/)：按时间浏览全部文章
- [关于](https://tu-molo.github.io/about/)：站点与作者简介
- [友链](https://tu-molo.github.io/links/)：常用站点与交换链接
- 全站搜索：基于构建时生成的 JSON 索引

### 发布相关

- **自动同步**：每天 02:00（北京时间）定时构建一次，带上源码仓库的最新内容。
- **手动发布**：在本仓库 Actions 中运行 `pages` 工作流即可立即发布。
- **无需产物分支**：构建结果作为 Pages artifact 直接上传，不写入 `gh-pages` 分支。

---

## 技术栈

| 部分 | 使用 |
|---|---|
| 静态站点生成 | Hugo 0.168.0 extended |
| 主题 | [hugo-theme-stack](https://github.com/CaiJimmy/hugo-theme-stack)（内置在源码仓库中） |
| 公式 | KaTeX |
| 托管 | GitHub Pages（GitHub Actions 构建部署） |
| 部署工作流 | `.github/workflows/pages.yml` |

> 主题许可为 GPL-3.0-only，第三方依赖遵循各自的开源协议。

---

## 目录结构

```
tu-MOLO.github.io/
├─ .github/
│  └─ workflows/
│     └─ pages.yml          # 拉取 hugo-main 构建并部署到 Pages
├─ .nojekyll                # 跳过 Jekyll 处理，直接发布静态文件
└─ README.md
```

构建产物不进入本仓库：工作流构建完成后通过 `actions/upload-pages-artifact` 与 `actions/deploy-pages` 直接发布。

---

## 本地运行

本仓库没有可本地构建的站点源码。需要预览或修改站点时，请使用源码仓库：

```bash
git clone https://github.com/tu-MOLO/hugo-main.git
cd hugo-main
hugo server -D
```

需要 **Hugo 0.168.0 extended**，默认预览地址为 <http://localhost:1313/>；`-D` 会同时渲染草稿。

只想查看线上效果，直接访问 <https://tu-molo.github.io/>。

---

## 写作 / 发布流程

### 写作

文章在 `hugo-main` 中撰写：

```bash
hugo new content/post/my-post/index.md
```

front matter 使用 TOML，需手写英文 `slug`，`date` 使用 `YYYY-MM-DD`，`draft: true` 不会发布；封面用 `image` 指定。完整约定见 `hugo-main` 的 [README](https://github.com/tu-MOLO/hugo-main) 与 `docs/写作教程.md`。

### 发布

1. 在 `hugo-main` 提交并推送 `main`。
2. 本仓库的 `pages` 工作流按以下任一方式运行：
   - 定时任务：每天 18:00 UTC（北京时间 02:00）；
   - 手动触发：Actions → `pages` → Run workflow；
   - 本仓库 `main` 有推送时。
3. 工作流检出 `hugo-main` 的 `main`，用 Hugo 0.168.0 extended 执行 `hugo -D` 构建。
4. 上传构建产物并部署到 GitHub Pages，站点更新完成。

---

## 部署

- **线上站点**：<https://tu-molo.github.io/>
- **源码仓库**：<https://github.com/tu-MOLO/hugo-main>
- **发布仓库**：<https://github.com/tu-MOLO/tu-MOLO.github.io>

Pages 的构建来源设置为 **GitHub Actions**。工作流使用 `github-pages` 环境，权限为 `contents: read`、`pages: write`、`id-token: write`，并以 `pages` 并发组串行执行；`.nojekyll` 用于跳过 Jekyll 处理。

---

## 联系

- GitHub：[@tu-MOLO](https://github.com/tu-MOLO)
- 站点：[tu-molo.github.io](https://tu-molo.github.io/)

---

## 许可证 / 版权

- **本仓库未声明许可证**：根目录没有 `LICENSE` 文件。
- 站内文章除特别注明外均为本人原创，转载请署名并附原文链接。
- 仓库中的主题与第三方依赖遵循各自的开源协议（Stack 主题为 GPL-3.0-only）。

---

Made with ❤️ by Molo
