# hang

个人博客：**Hexo + hexo-theme-zen（禅）**，通过 GitHub Actions 自动构建并发布到 GitHub Pages。

- 线上地址：<https://yuhang234.github.io/hang/>
- 技术栈：Hexo 8 + EJS 主题 `hexo-theme-zen`（vendored 到 `themes/zen/`，已做中文长文与子路径适配）
- 部署方式：artifact 发布（不需要 `gh-pages` 分支），推 `main` 即上线

---

## 1. 本地预览

要求 **Node.js 20+**（CI 固定 Node 22，见 `.github/workflows/deploy.yml` 的 `NODE_VERSION`；本地见 `.nvmrc`）。

```bash
npm ci              # 首次：按 package-lock.json 精确安装
npm run server      # 起本地服务，地址 http://localhost:4000/hang/
npm run build       # 生成 public/ 并跑子路径自检
npm run clean       # 清掉 public/ 与缓存
```

`hexo server` 会按 `root: /hang/` 提供页面，所以本地访问地址是
**<http://localhost:4000/hang/>**（不是 `http://localhost:4000/`，根路径返回 404）。
本地预览因此和线上路径一致；构建产物的链接前缀还有 `tools/verify-build.mjs`
做静态校验（见第 5 节）。

想用纯静态服务器按 GitHub Pages 的方式验证产物：

```bash
npx hexo generate
mkdir -p /tmp/pages-sim && rm -rf /tmp/pages-sim/hang && cp -R public /tmp/pages-sim/hang
cd /tmp/pages-sim && python3 -m http.server 8731
# 打开 http://127.0.0.1:8731/hang/
```

## 2. 写作流程

### 新增文章

```bash
npx hexo new post "文章标题"      # 生成 source/_posts/<YYYY-MM-DD>-文章标题.md（日期取当天）
```

也可以直接把 Markdown 文件放进 `source/_posts/`，文件名建议 `YYYY-MM-DD-english-slug.md`。

### Front Matter 约定

```yaml
---
title: 文章标题
date: 2026-11-17 20:30:00        # 必填，决定排序与 URL
updated: 2026-11-18 09:00:00     # 可选，只在需要显示「更新于」时写
tags:                            # 可选
  - 读书
categories:                      # 可选
  - 随笔
description: 一句话摘要，用于 <meta name="description">   # 可选
---
```

正文从 `---` 之后的空行开始写。

### 新增独立页面

直接在 `source/` 下写 Markdown 文件，文件名就是 URL：`source/about.md` 渲染为 `/hang/about.html`，
`_config.zen.yml` 里菜单「关于」指向的就是它。

不要用 `npx hexo new page about`：它生成 `source/about/index.md`，URL 变成 `/hang/about/`，
菜单里的 `about.html` 就没人接手，`tools/verify-build.mjs` 第 4 项检查会直接失败。

页面使用 `themes/zen/layout/page.ejs`（只有标题 + 正文，不带日期）。

### 图片

1. 图片文件放到 `source/images/`；
2. 文章里写站内绝对路径：`![说明](/images/example.svg)`。

渲染时 Hexo 会自动补上 `root`（`/hang/`），**不要自己写 `/hang/images/...`**，否则会变成
`/hang/hang/images/...` 而 404。`README` 与示例文章都按这个约定写。

### 删除示例文章

`source/_posts/2026-11-17-hello-zen.md` 与 `source/images/example.svg` 只是排版示例，
文章内容迁移任务接管 `source/_posts/` 后可以直接删除，不影响构建。

## 3. 目录结构

```
_config.yml                 # 站点配置（url / root / 主题 / 高亮 / 分页）
_config.zen.yml             # 主题配置（随仓库提交；主题目录没有 _config.yml，配置全部写这里）
package.json / lock         # 依赖与锁定版本（构建可复现）
.github/workflows/deploy.yml # CI：构建 + 自检 + 发布 Pages（仅 main）
.github/workflows/build-check.yml # CI：PR 上只跑构建 + 自检，不发布
tools/verify-build.mjs      # 子路径自检脚本（CI 与本地共用）
themes/zen/                 # vendored 主题（上游 + 本仓库补丁，见该目录 UPSTREAM.md）
  layout/                   # EJS 模板
  source/css/style.min.css  # 上游基础样式
  source/css/reading.css    # 中文长文阅读适配层（本仓库新增）
source/_posts/              # 文章（写作任务负责内容）
source/images/              # 站点图片
source/about.md             # 关于页
source/404.md               # 404 页（permalink: 404.html）
scaffolds/                  # hexo new 的模板
```

## 4. 部署原理

```
push → main
   │
   ├─ GitHub Actions: .github/workflows/deploy.yml
   │    ├─ actions/setup-node@v4 (Node 22, cache: npm)
   │    ├─ npm ci                        # 按 lock 文件精确安装
   │    ├─ npx hexo generate             # 产出 public/
   │    ├─ node tools/verify-build.mjs   # 子路径自检，失败即中断
   │    ├─ touch public/.nojekyll
   │    ├─ actions/configure-pages@v5
   │    ├─ actions/upload-pages-artifact@v3 (path: public)
   │    └─ actions/deploy-pages@v4       # 发布到 Pages
   │
   └─ https://yuhang234.github.io/hang/
```

要点：

- **artifact 方式**：不再需要 `gh-pages` 分支，也不需要在仓库里提交 `public/`。
- 仓库 Pages 设置必须是 **Settings → Pages → Build and deployment → Source: GitHub Actions**
  （已通过 API 在 `yuhang234/hang` 上设为 `build_type: workflow`）。
- Checkout 之后立即执行**仓库守卫**：`$GITHUB_REPOSITORY` 不是 `yuhang234/hang` 就直接失败，
  防止误把博客发布到别的仓库（尤其是 `yuhang234.github.io`）。
- 失败可见性：构建/发布失败时会写 `$GITHUB_STEP_SUMMARY`（仓库、分支、提交、Node 版本、
  常见原因）；构建失败时还有 `ls public` 之类的现场输出，日志不会静默。
- `permissions` 只给 `contents: read`、`pages: write`、`id-token: write`；`concurrency`
  保证同一时间只有一次发布。
- PR 上另有 `.github/workflows/build-check.yml`：只跑 `npm ci` + `hexo generate` +
  `verify-build`，`contents: read` 权限，不接触 Pages。发布永远不会从 PR 发出。

手动触发：Actions → *Deploy to GitHub Pages* → Run workflow。

## 5. 子路径部署（最容易出错的地方）

站点在 **子路径** `/hang/` 下，而不是域名根目录。`_config.yml` 里两项必须成对：

```yaml
url: https://yuhang234.github.io/hang   # 不带末尾斜杠
root: /hang/                            # 带首尾斜杠
```

- `root` 决定 Hexo 生成的站内链接前缀；写成 `/` 会让所有 CSS/JS/图片 404。
- 模板里**站点根链接必须走 `url_for()`**（如 `href="<%- url_for('/') %>"`），
  写死 `href="/"` 会跳到 `yuhang234.github.io` 根目录——那是另一个站点。
- Markdown 里的图片/链接用站内绝对路径（`/images/x.svg`），由 marked 的 `prependRoot`
  补前缀；`url`/`root` 不配对时这里会先出问题。

`tools/verify-build.mjs` 会在每次构建后检查，任何一条不满足就 `exit 1`：

1. `index.html`、`404.html`、`css/style.min.css`、`css/reading.css` 存在；
2. 首页所有 `/` 开头的链接都带 `/hang/` 前缀；
3. 全站 HTML 里没有缺 `/hang/` 前缀的站内链接（写了 `href="/"` 会在这里被抓到）；
4. 被引用的站内资源文件真实存在。

## 6. 为什么不能碰 `yuhang234.github.io` 仓库

`yuhang234/yuhang234.github.io` 是账号下的**用户主页仓库**（求职主页，<https://yuhang234.github.io/>），
GitHub Pages 对它有特殊规则：用户主页仓库永远发布在**域名根目录**。

因此：

- 该仓库属于**另一套内容与另一条任务线**，本任务不读、不改、不新增文件；
- 本博客的所有产出都只在 `yuhang234/hang` 里，部署到 `/hang/` 子路径，两者互不覆盖；
- 若把本站发布工具指向 `yuhang234.github.io`，**会把求职主页整个覆盖掉**，后果不可逆。
  工作流里的仓库守卫就是为了拦这类误操作；
- 需要动那个仓库时，必须另有任务与明确授权。

## 7. 主题说明

`themes/zen/` 是上游 [mouyase/hexo-theme-zen](https://github.com/mouyase/hexo-theme-zen)
的 vendored 副本（上游固定在本仓库记录的 commit），带本仓库补丁：修复子路径部署的硬编码链接、
新增 `page.ejs`/分页/上一篇下一篇、`reading.css` 中文长文排版层，以及移除评论组件与其随附脚本。

- 主题**配置**写在站点根的 `_config.zen.yml`（随仓库提交），不在 `themes/zen/` 里改配置：
  Hexo 读 `themes/<theme>/_config.yml`，再由站点根 `_config.<theme>.yml` 覆盖它（方向是根覆盖主题目录）；
- 改动清单与升级方式见 [`themes/zen/UPSTREAM.md`](themes/zen/UPSTREAM.md)。

## 8. 排错

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 线上白页 / 无样式 | `root` 不是 `/hang/`，或 `url` 带了尾部斜杠 | 改回配对值后重新构建 |
| 点站名跳到求职主页 | 模板里写死 `href="/"` | 改成 `url_for('/')`，`npm run build` 会拦住 |
| 图片 404、地址变成 `/hang/hang/...` | Markdown 里自己写了 `/hang/` 前缀 | 改成 `/images/x.svg` |
| Actions 失败在 `npm ci` | `package-lock.json` 没同步 | 本地 `npm install` 后提交 lock 文件 |
| Actions 失败在 Verify | 子路径自检不通过 | 看日志里给出的具体链接 |
| 发布失败 `Pages is not enabled` | 仓库 Pages Source 不是 GitHub Actions | Settings → Pages 改 Source |

## 9. 依赖

Node 20+（CI 用 22）。依赖锁在 `package-lock.json`，命令用 `npm ci` 保证可复现：

- `hexo` 8.x、`hexo-renderer-ejs`、`hexo-renderer-marked`
- `hexo-generator-index` / `archive` / `category` / `tag`、`hexo-server`
- 无付费服务、无外部凭据；主题自带的评论组件（Twikoo / beaudar）已移除，构建产物不含额外第三方脚本。
