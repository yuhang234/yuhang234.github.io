# themes/zen 的来源与改动

本目录是上游主题的 vendored 副本，**不是 git submodule**：主题文件随本仓库提交，
构建时不需要额外 clone，Actions 里也不会因为子模块拉取失败而静默降级。

- 上游：<https://github.com/mouyase/hexo-theme-zen>（MIT，见 `LICENSE`）
- 固定的上游提交：`2503043254f71c3e789dcb59fa55ee7ccee6e462`（2024-07-27，branch `main`）
- 引入原因：该主题不在 npm 上，Hexo 又只从 `themes/<name>/` 读模板，因此必须把文件放进仓库

## 外观约定（重要）

站点外观**必须**与上游一致：配色、字号、行高、版心宽度全部来自上游自带的两个样式表。

| 样式表 | 作用 |
| --- | --- |
| `source/css/style.min.css` | 上游基础样式，`#fff` 底色 / `#222` 标题 / `#444` 正文 / `#3273dc` 链接 / `#8b6fcb` 已访问 / `#f2f2f2` 代码底色 |
| `source/css/partial/atom-one-dark.min.css` | 上游自带的代码高亮配色（`head.ejs` 里引入） |

两个文件都是上游原样 vendored，`sha256` 与固定提交逐字节一致。
**不要**在本目录或站点里再加任何 CSS 覆盖层（字体栈、行高、暖色纸感底色、自制配色都算）：
本仓库曾有一层 `source/css/reading.css` 把 `:root` 的配色变量整块换掉，导致线上与上游观感不同，
已于 2026-11-18 删除。要改版式就改上游，或者另开任务并有明确授权，不要在自己仓库里叠覆盖层。

## 本仓库相对上游的改动

主题配置**不在这里改**：Hexo 读取主题目录下的 `themes/<theme>/_config.yml`（本目录没有这个文件，
主题默认值直接来自模板代码），随后被仓库根的 `_config.<theme>.yml`（即 `_config.zen.yml`）覆盖；
方向是「站点根覆盖主题目录」，而不是反过来。把主题配置放进 `themes/zen/` 不会生效，
所以不要在这里保留配置副本。

除此之外的全部文件都是上游原样内容。改动只有下面三组：

### 1. 站内链接补丁（必须，否则站名/404 会跳错站点）

| 文件 | 改动 |
| --- | --- |
| `layout/partial/header.ejs` | 站名链接 `href="/"` → `href="<%- url_for('/') %>"`，跟随 `_config.yml` 的 `root` 生成正确地址 |
| `layout/404.ejs` | 「返回主页」`href="/"` → `href="<%- url_for('/') %>"` |

`layout/partial/footer.ejs` 保持上游原样：上游页脚没有硬编码 `href="/"`，
友情链接只在 `theme.friends` 非空时渲染，本站 `friends` 为空，因此不需要补丁。
注意 `theme.friends` 里的 `url` 会被原样输出（不经 `url_for()`），将来加友链必须写绝对外链，
写相对路径会让 `tools/verify-build.mjs` 的子路径检查失败。

### 2. 评论子系统移除（继续保持移除）

| 文件 | 改动 |
| --- | --- |
| `layout/components/twikoo.ejs` / `layout/components/beaudar.ejs` | 删除：评论区组件模板 |
| `source/js/twikoo.all.min.js` | 删除：上游随附的 568 KB 第三方包，只被 twikoo 组件引用；压缩包头部要求的 LICENSE 未随仓库提交，发布它也缺 MIT 声明，且包内含形似凭据的字符串（会触发 GitHub 推送保护） |
| `layout/post.ejs` | 删除两个组件的挂载点（其余内容与上游一致） |
| `_config.zen.yml`（站点根） | 不保留 `twikoo` / `beaudar` 两段配置 |

不要重新引入这四个文件中的任何一个。

### 3. 分类 / 标签 / 归档的列表模板

上游只留下一个 0 字节的 `categories.ejs` 占位，既没有 `tags.ejs`，也没有单个词条页与归档页的模板。
而导航里有「分类 / 标签」两项，`index.ejs` 又只列 `site.posts`；那些入口一旦点进去就会退回
`index.ejs`，显示全站所有文章，而不是该词条自己的文章。为此补了下面五个模板，全部沿用上游
`index.ejs` 的标记结构（`main` + `h2` + `ul.blog-posts`）与 `style.min.css` 已有样式，
**不引入任何新的 CSS**，所以外观仍由 `style.min.css` 单独决定：

| 文件 | 改动 |
| --- | --- |
| `layout/categories.ejs` | 填充：遍历 `site.categories`，列出分类名与篇数（上游该文件为 0 字节） |
| `layout/tags.ejs` | 新增：遍历 `site.tags`，列出标签名与篇数 |
| `layout/category.ejs` | 新增：单个分类页，只遍历 `page.posts`，标题「分类：<名称>」 |
| `layout/tag.ejs` | 新增：单个标签页，只遍历 `page.posts`，标题「标签：<名称>」 |
| `layout/archive.ejs` | 新增：归档页（`/archives/` 与按年/月），只遍历 `page.posts`，标题「归档[: 年 [月]]」 |

前两个对应站点根的 `source/categories/index.md`（`layout: categories`）与
`source/tags/index.md`（`layout: tags`）；后三个正是 Hexo 给 `/categories/<name>/`、
`/tags/<name>/`、`/archives/…` 解析布局时最先命中的名字（`['category','archive','index']`、
`['tag','archive','index']`、`['archive','index']`）。

三个词条/归档模板**必须**用 `page.posts`（当前页自己的文章），绝不能用 `site.posts`；
`index.ejs` 保持与上游 `2503043253` 逐字节一致（`sha256` 相同），首页列表因此仍来自 `site.posts`。
`tools/verify-build.mjs` 之外，本任务另有一次性的 `verify-terms.mjs` 逐个词条核对产物篇数。

**分页关闭**：这三个模板都不渲染 `paginator`，所以 `_config.yml` 里
`category_generator.per_page` 与 `tag_generator.per_page` 都设为 `0`（与 `archive_generator`
一致）。否则某个标签词条页只显示第一页 10 篇，而列表页写着全部篇数，`/page/2/`、`/page/3/`
又没有入口；设成 `0` 后每个词条页一次列出全部文章。

**已接受的权衡（dropped paginator / orphaned pages）**：上游 `index.ejs` 不渲染 `paginator`，
而 `_config.yml` 里 `index_generator.per_page` 仍是 10，于是 Hexo 会额外产出
`/page/2/`、`/page/3/` 这些与首页字节相同的整站列表，且没有任何入口链接过去。
这属于「按上游原样保留 `index.ejs`」的必然结果，评审（review-2）判定 `no-op`，
本仓库接受现状、不作为缺陷修补；要消除它只能改上游模板或调 `per_page`，两者都超出本任务范围。

### 4. 上游根目录未收录的文件

上游仓库根目录还有两个文件，本仓库**有意不收录**，它们不在 `layout/` 与 `source/` 里、Hexo 也不读取：

| 上游文件 | 不收录的原因 |
| --- | --- |
| `README.md` | 上游主题自己的说明，介绍 Twikoo / beaudar 评论功能，而本仓库已移除评论；留着会与事实相反 |
| `_config.zen.yml` | 上游随附的配置模板副本，Hexo 只读主题目录的 `_config.yml`，不读这个文件名；且其中含 twikoo / beaudar 两段，与上一条冲突 |

## 核对改动

```bash
git clone https://github.com/mouyase/hexo-theme-zen /tmp/zen-upstream
cd /tmp/zen-upstream && git switch --detach 2503043254f71c3e789dcb59fa55ee7ccee6e462
diff -rq <repo>/themes/zen /tmp/zen-upstream --exclude=.git
```

预期输出只剩：

```
Only in /tmp/zen-upstream: _config.zen.yml
Files themes/zen/layout/404.ejs and /tmp/zen-upstream/layout/404.ejs differ
Only in themes/zen/layout: archive.ejs
Files themes/zen/layout/categories.ejs and /tmp/zen-upstream/layout/categories.ejs differ
Only in themes/zen/layout: category.ejs
Only in /tmp/zen-upstream/layout: components
Files themes/zen/layout/partial/header.ejs and /tmp/zen-upstream/layout/partial/header.ejs differ
Files themes/zen/layout/post.ejs and /tmp/zen-upstream/layout/post.ejs differ
Only in themes/zen/layout: tag.ejs
Only in themes/zen/layout: tags.ejs
Only in /tmp/zen-upstream: README.md
Only in /tmp/zen-upstream/source: js
Only in themes/zen: UPSTREAM.md
```

即：外观文件（`source/css/`、`source/js/` 里除已删的 twikoo 包外全部）与上游逐字节一致，
差异只落在第 1–3 组模板，以及第 4 组的两个未收录文件。`layout/index.ejs` 不在差异列表里，
可单独核对 `sha256sum themes/zen/layout/index.ejs` 与上游同路径文件相同。

## 升级上游的方式

1. `git clone https://github.com/mouyase/hexo-theme-zen` 到临时目录，切到目标提交；
2. 用新文件整体替换 `layout/` 与 `source/`，**排除** `layout/components/` 与 `source/js/twikoo.all.min.js`；
3. 在 `layout/partial/header.ejs` 与 `layout/404.ejs` 重新打上 `url_for('/')` 补丁；
4. 在 `layout/post.ejs` 删掉两个评论组件挂载点；
5. 重新补上 `layout/categories.ejs`、`layout/tags.ejs`、`layout/category.ejs`、`layout/tag.ejs`、
   `layout/archive.ejs`（参考本文件第 3 组）；
6. 更新本文件顶部的「固定的上游提交」；
7. `npm run build` —— `tools/verify-build.mjs` 会拦住旧 `/hang/` 前缀残留、以及自建样式覆盖层复活；
8. 本地按 README 第 1 节的方式预览一遍（根路径 `http://localhost:4000/`）。

上游若已修复上述子路径问题，对应补丁可以删掉并同步更新本文件。