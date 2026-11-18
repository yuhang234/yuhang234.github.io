# 知乎文章迁移清单

- 采集对象：船长知乎主页 <https://www.zhihu.com/people/50-48-84-78-90>
- 文章总数：23（主页「文章」计数），本清单条目 23
- 状态统计：成功 23 / 部分成功 0 / 失败 0 / 无法获取 0 / 未处理 0
- 正文文件：`source/_posts/`；图片目录：`source/images/zhihu/<知乎文章 id>/`
- 发表时间取自知乎文章 API 的 `created` 时间戳（+08:00），缺失时回退到正文 Front Matter 的 `date`；页面可见文本「发布于/编辑于 …」原文记录在每篇 Front Matter 的 `zhihu_time` 字段
- 迁移保留原文全部文字，未润色、未删减；知乎编辑器产生的零宽空格、空占位段落已去除（纯排版噪声，不含文字）
- `tags` 统一为 `知乎`（迁移来源标记，非原文标签）
- 文章类型：`原创` 对应知乎 API `article_type=normal`；非原创（转发/回答/想法）如出现会按其原始类型标注，不冒充原创
- 文章清单通过已登录浏览器会话只读调用知乎文章 API 获取，规避列表页偶发的「系统繁忙」
- 图片引用使用站点根相对路径 `/images/zhihu/<id>/xx.jpg`；Hexo 需设置 `root: /hang/`（hexo-renderer-marked 默认 `prependRoot: true` 会自动补齐前缀）
- 图片下载失败一律记为「部分成功」，并在本清单说明原因，不保留外链伪装成功

| # | 标题 | 类型 | 发表时间 | 原文 URL | 本地文件 | 图片数 | 状态 |
|---|---|---|---|---|---|---|---|
| 1 | 你以为在学，其实只是"在看" | 原创 | 2026-08-27 15:47:25 | [https://zhuanlan.zhihu.com/p/2076334812554704095](https://zhuanlan.zhihu.com/p/2076334812554704095) | `source/_posts/2026-08-27-ni-yi-wei-zai-xue-qi-shi-zhi-shi-zai-kan.md` | 0 | success |
| 2 | 只有行动是三维的 | 原创 | 2026-08-25 21:48:05 | [https://zhuanlan.zhihu.com/p/2075700172353450318](https://zhuanlan.zhihu.com/p/2075700172353450318) | `source/_posts/2026-08-25-zhi-you-xing-dong-shi-san-wei-de.md` | 0 | success |
| 3 | 大脑停不下来，是因为你一直在读 | 原创 | 2026-08-19 14:00:57 | [https://zhuanlan.zhihu.com/p/2073407976426180913](https://zhuanlan.zhihu.com/p/2073407976426180913) | `source/_posts/2026-08-19-da-nao-ting-bu-xia-lai-shi-yin-wei-ni-yi-zhi-zai-du.md` | 0 | success |
| 4 | 原则不是背下来的，是疼出来的 | 原创 | 2026-08-06 21:21:05（页面仅显示「编辑于」；发表时间取自 datePublished 元数据） | [https://zhuanlan.zhihu.com/p/2068808799025099630](https://zhuanlan.zhihu.com/p/2068808799025099630) | `source/_posts/2026-08-06-yuan-ze-bu-shi-bei-xia-lai-de-shi-teng-chu-lai-de.md` | 0 | success |
| 5 | 如非必要，勿增实体 | 原创 | 2026-08-04 20:59:23（页面仅显示「编辑于」；发表时间取自 datePublished 元数据） | [https://zhuanlan.zhihu.com/p/2068078566378582242](https://zhuanlan.zhihu.com/p/2068078566378582242) | `source/_posts/2026-08-04-ru-fei-bi-yao-wu-zeng-shi-ti.md` | 0 | success |
| 6 | 你嘴里说不出来的话，其实是被写作脑改坏了 | 原创 | 2026-08-03 16:49:43（页面仅显示「编辑于」；发表时间取自 datePublished 元数据） | [https://zhuanlan.zhihu.com/p/2067653266410942992](https://zhuanlan.zhihu.com/p/2067653266410942992) | `source/_posts/2026-08-03-ni-zui-li-shuo-bu-chu-lai-de-hua-qi-shi-shi-bei-xie-zuo-nao.md` | 0 | success |
| 7 | 你不是不够努力，是不敢停下来想 | 原创 | 2026-08-02 21:42:28 | [https://zhuanlan.zhihu.com/p/2067364654997837545](https://zhuanlan.zhihu.com/p/2067364654997837545) | `source/_posts/2026-08-02-ni-bu-shi-bu-gou-nu-li-shi-bu-gan-ting-xia-lai-xiang.md` | 0 | success |
| 8 | 你看到的不是真理，是你站的地方 | 原创 | 2026-08-02 21:10:23（页面仅显示「编辑于」；发表时间取自 datePublished 元数据） | [https://zhuanlan.zhihu.com/p/2067355950726509283](https://zhuanlan.zhihu.com/p/2067355950726509283) | `source/_posts/2026-08-02-ni-kan-dao-de-bu-shi-zhen-li-shi-ni-zhan-de-di-fang.md` | 0 | success |
| 9 | 先改环境，别先改自己 | 原创 | 2026-08-02 20:56:10（页面仅显示「编辑于」；发表时间取自 datePublished 元数据） | [https://zhuanlan.zhihu.com/p/2067352904508388420](https://zhuanlan.zhihu.com/p/2067352904508388420) | `source/_posts/2026-08-02-xian-gai-huan-jing-bie-xian-gai-zi-ji.md` | 0 | success |
| 10 | 别等完美版本：像算法一样迭代自己 | 原创 | 2026-07-26 09:23:29（页面仅显示「编辑于」；发表时间取自 datePublished 元数据） | [https://zhuanlan.zhihu.com/p/2064641882500739236](https://zhuanlan.zhihu.com/p/2064641882500739236) | `source/_posts/2026-07-26-bie-deng-wan-mei-ban-ben-xiang-suan-fa-yi-yang-die-dai-zi-ji.md` | 0 | success |
| 11 | 别等大脑想明白：先去做，理解会在行动中长出来 | 原创 | 2026-07-25 22:33:37 | [https://zhuanlan.zhihu.com/p/2064478396688683162](https://zhuanlan.zhihu.com/p/2064478396688683162) | `source/_posts/2026-07-25-bie-deng-da-nao-xiang-ming-bai-xian-qu-zuo-li-jie-hui-zai.md` | 0 | success |
| 12 | 真正的INTJ：清冷理性只是表象，极致清醒才是内核 | 原创 | 2026-07-25 10:45:45（页面仅显示「编辑于」；发表时间取自 datePublished 元数据） | [https://zhuanlan.zhihu.com/p/2064300150407931837](https://zhuanlan.zhihu.com/p/2064300150407931837) | `source/_posts/2026-07-25-zhen-zheng-de-qing-leng-li-xing-zhi-shi-biao-xiang-ji-zhi.md` | 0 | success |
| 13 | 依赖高级AI后，我弄丢了自己的主体性 | 原创 | 2026-07-24 16:50:25 | [https://zhuanlan.zhihu.com/p/2064029241415672628](https://zhuanlan.zhihu.com/p/2064029241415672628) | `source/_posts/2026-07-24-yi-lai-gao-ji-ai-hou-wo-nong-diu-le-zi-ji-de-zhu-ti-xing.md` | 0 | success |
| 14 | 将自己学习的地方和睡觉的地方分开，拥有自己的书房之后有多爽 | 原创 | 2026-07-24 15:34:07 | [https://zhuanlan.zhihu.com/p/2064010434227737834](https://zhuanlan.zhihu.com/p/2064010434227737834) | `source/_posts/2026-07-24-jiang-zi-ji-xue-xi-de-di-fang-he-shui-jiao-de-di-fang-fen.md` | 0 | success |
| 15 | 为什么今天仍要读《大众哲学》 | 原创 | 2026-07-24 07:35:29（页面仅显示「编辑于」；发表时间取自 datePublished 元数据） | [https://zhuanlan.zhihu.com/p/2063889921249694040](https://zhuanlan.zhihu.com/p/2063889921249694040) | `source/_posts/2026-07-24-wei-shen-me-jin-tian-reng-yao-du-da-zhong-zhe-xue.md` | 0 | success |
| 16 | 意义与效率，都不是追出来的 | 原创 | 2026-07-23 18:53:14（页面仅显示「编辑于」；发表时间取自 datePublished 元数据） | [https://zhuanlan.zhihu.com/p/2063698139060646062](https://zhuanlan.zhihu.com/p/2063698139060646062) | `source/_posts/2026-07-23-yi-yi-yu-xiao-lv-dou-bu-shi-zhui-chu-lai-de.md` | 0 | success |
| 17 | 人一定不要长时间地呆在同一个地方 | 原创 | 2026-07-23 18:37:18（页面仅显示「编辑于」；发表时间取自 datePublished 元数据） | [https://zhuanlan.zhihu.com/p/2063693976914470065](https://zhuanlan.zhihu.com/p/2063693976914470065) | `source/_posts/2026-07-23-ren-yi-ding-bu-yao-zhang-shi-jian-di-dai-zai-tong-yi-ge-di.md` | 0 | success |
| 18 | 《曾国藩传》与左宗棠的恩怨情仇 | 原创 | 2024-12-12 00:00:23 | [https://zhuanlan.zhihu.com/p/12128603815](https://zhuanlan.zhihu.com/p/12128603815) | `source/_posts/2024-12-12-ceng-guo-fan-chuan-yu-zuo-zong-tang-de-en-yuan-qing-chou.md` | 2 | success |
| 19 | 《曾国藩转》太平天国最后的战役 | 原创 | 2024-12-11 00:13:42 | [https://zhuanlan.zhihu.com/p/11908937567](https://zhuanlan.zhihu.com/p/11908937567) | `source/_posts/2024-12-11-ceng-guo-fan-zhuan-tai-ping-tian-guo-zui-hou-de-zhan-yi.md` | 0 | success |
| 20 | 读《曾国藩传》 | 原创 | 2024-12-10 00:18:44 | [https://zhuanlan.zhihu.com/p/11687442702](https://zhuanlan.zhihu.com/p/11687442702) | `source/_posts/2024-12-10-du-ceng-guo-fan-chuan.md` | 1 | success |
| 21 | 12.1 | 原创 | 2024-12-02 00:08:50 | [https://zhuanlan.zhihu.com/p/10127602186](https://zhuanlan.zhihu.com/p/10127602186) | `source/_posts/2024-12-02-zhihu-10127602186.md` | 0 | success |
| 22 | 11.30 | 原创 | 2024-12-01 00:37:59 | [https://zhuanlan.zhihu.com/p/10013648655](https://zhuanlan.zhihu.com/p/10013648655) | `source/_posts/2024-12-01-zhihu-10013648655.md` | 0 | success |
| 23 | 自我的批判 | 原创 | 2024-11-29 23:56:26 | [https://zhuanlan.zhihu.com/p/9880722524](https://zhuanlan.zhihu.com/p/9880722524) | `source/_posts/2024-11-29-zi-wo-de-pi-pan.md` | 0 | success |
