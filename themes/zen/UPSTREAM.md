# themes/zen 的来源与改动

本目录是上游主题的 vendored 副本，**不是 git submodule**：主题文件随本仓库提交，
构建时不需要额外 clone，Actions 里也不会因为子模块拉取失败而静默降级。

- 上游：<https://github.com/mouyase/hexo-theme-zen>（MIT，见 `LICENSE`）
- 固定的上游提交：`2503043254f71c3e789dcb59fa55ee7ccee6e462`（2024-07-27，branch `main`）
- 引入原因：该主题不在 npm 上，Hexo 又只从 `themes/<name>/` 读模板，因此必须把文件放进仓库

## 本仓库相对上游的改动

主题配置**不在这里改**：Hexo 读取主题目录下的 `themes/<theme>/_config.yml`（本目录目前没有这个文件，
主题默认值直接来自模板代码），随后被仓库根的 `_config.<theme>.yml`（即 `_config.zen.yml`）覆盖；
方向是「站点根覆盖主题目录」，而不是反过来。把主题配置放进 `themes/zen/` 不会生效，
所以不要在这里保留配置副本。

### 1. 子路径部署修复（必须，否则 `/hang/` 下会崩）

| 文件 | 改动 |
| --- | --- |
| `layout/partial/header.ejs` | 站名链接 `href="/"` → `url_for('/')`，否则点站名跳到域名根（另一个仓库的站点） |
| `layout/404.ejs` | 「返回主页」`href="/"` → `url_for('/')` |
| `layout/partial/footer.ejs` | 友情链接改用 `url_for()`，页脚标记整理为 `p` |

### 2. 结构与功能

| 文件 | 改动 |
| --- | --- |
| `layout/page.ejs` | 新增：独立页面不再落到 `post` 布局（去掉页面上的发布日期，只留标题 + 正文） |
| `layout/post.ejs` | 无条件渲染标题与日期，增加标签、更新时间（仅在 Front Matter 写了 `updated` 时）与「上一篇 / 下一篇」导航 |
| `layout/categories.ejs` | 删除：0 字节空模板，Hexo 的布局查找从不请求 `categories`（分类页走 `category` → `archive` → `index`），留着只会误导升级时重放 |
| `layout/index.ejs` | 增加归档/标签/分类页标题，按 `page.total > 1` 渲染分页器，日期用 `datetime` 属性 |
| `layout/partial/head.ejs` | 引入 `reading.css`；favicon 改为按配置可选；`<title>` 收紧空白；补 `theme-color`；`description` 支持按页覆盖；不再引入 `atom-one-dark` 深色代码配色 |

### 3. 中文长文阅读体验

| 文件 | 改动 |
| --- | --- |
| `source/css/reading.css` | 新增：中文字体栈（PingFang SC / 微软雅黑 / Noto Sans CJK）、正文 18px + 1.9 行高、段距、标题层级用 `em` 随正文字号缩放、代码块横向滚动与浅色语法配色、图片自适应居中、表格窄屏横向滚动、768px / 560px 两档断点、`prefers-reduced-motion` |
| `source/css/partial/atom-one-dark.min.css` | 删除：深色代码配色与浅色正文不协调，改由 `reading.css` 提供浅色配色 |

### 4. 移除评论组件

本博客不需要评论，上游自带的评论子系统整块删除：

| 文件 | 改动 |
| --- | --- |
| `layout/components/twikoo.ejs` / `layout/components/beaudar.ejs` | 删除：评论区组件模板 |
| `source/js/twikoo.all.min.js` | 删除：上游随附的 568 KB 第三方包，只被 twikoo 组件引用；压缩包头部要求的 LICENSE 未随仓库提交，发布它也缺 MIT 声明 |
| `layout/post.ejs` | 删除两个组件的挂载点 |
| `_config.zen.yml`（站点根） | 删除 `twikoo` / `beaudar` 两段配置 |

## 升级上游的方式

1. `git clone https://github.com/mouyase/hexo-theme-zen` 到临时目录，切到目标提交；
2. 用新文件替换 `layout/` 与 `source/`，**保留**本文档列出的改动（逐条对照重放）；
3. 更新本文件顶部的「固定的上游提交」；
4. `npm run build` —— `tools/verify-build.mjs` 会拦住子路径前缀被回退的问题；
5. 本地按 README 第 1 节的 `/hang/` 子路径方式预览一遍。

上游若已修复上述子路径问题，对应补丁可以删掉；`reading.css` 属于本仓库自有排版层，与上游无关。