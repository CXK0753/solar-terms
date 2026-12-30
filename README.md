# 时序 · 二十四节气长卷

![卷首 · 今日节气（冬至）](docs/screenshots/home.png)

<p>
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white">
  <img alt="CSS3" src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black">
  <img alt="零依赖" src="https://img.shields.io/badge/zero--dependencies-1f1f1f">
  <img alt="页面数" src="https://img.shields.io/badge/pages-29-b33a23">
  <img alt="离线可用" src="https://img.shields.io/badge/offline-ready-3f7d5a">
</p>

> 一个零依赖的中文多页交互作业：5 个功能页 + 24 个节气详情页，共 29 个静态页面。卷首看今日节气，节气盘看周期，物候页看三候风物，节气历看全年，每一节气都有自己的独立页面与地址。

**在线预览**：<https://cxk0753.github.io/solar-terms/> ｜ **本地运行**：双击 `index.html`，不需要安装依赖或联网。

## 页面预览

| 卷首 · 今日节气 | 节气盘 · 二十四节点 |
|:---:|:---:|
| [![卷首](docs/screenshots/home.png)](docs/screenshots/home.png) | [![节气盘](docs/screenshots/wheel.png)](docs/screenshots/wheel.png) |
| 今日节气大字、竖排诗笺、倒计时与三候一屏读完 | 立春起顺时针 24 个节点，点选看释义，再点一次进详情 |
| **物候 · 三候风物** | **节气历 · 四季二十四笺** |
| [![物候](docs/screenshots/hou.png)](docs/screenshots/hou.png) | [![节气历](docs/screenshots/calendar.png)](docs/screenshots/calendar.png) |
| 24 节气切换条，一页读完三候、习俗、时令食单与诗句 | 春夏秋冬各六节，24 张节气笺都是真实链接，当令带小签 |
| **节气笺 · 独立详情页** | **移动端 · 390px** |
| [![节气笺](docs/screenshots/term.png)](docs/screenshots/term.png) | [![移动端](docs/screenshots/mobile.png)](docs/screenshots/mobile.png) |
| 每个节气一个静态地址，含上一 / 下一节气翻页 | 窄屏两行顶栏，主导航横向滑动不消失，无横向溢出 |

> 截图为本机 Edge 无头模式实拍（1440 × 900 / 1000，移动端 390 × 844），拍摄日期 2026-12-30。

| 项目 | 内容 |
|---|---|
| 课程 / 班级 | （提交前填写） |
| 姓名 / 学号 | （提交前填写） |
| 完成日期 | 2026-12 |
| 技术栈 | 原生 HTML5 + CSS3 + JavaScript（经典脚本，无框架）+ Node 静态生成脚本（仅重建详情页时用） |
| 运行方式 | 双击 `index.html` 即可，不需要安装依赖或联网 |

---

## 一、作品简介

二十四节气是中国人用太阳周年运动刻下的时间刻度。作品以「一卷时序」为概念，把一年做成一部可以翻阅的宣纸长卷——视觉上是一卷到底，结构上分页而立：

- **卷首 `index.html`**：今日节气的大字、拼音、公历日期、太阳黄经与竖排诗笺，实时倒数到下一个节气；下方是五页导览卡与二十四节气索引；
- **节气盘 `wheel.html`**：以立春为起点、顺时针一周的 24 节点 SVG 圆盘，朱砂指针随选中节点转动；点选节点看释义，再点一次（或按回车）进入该节气详情页；
- **物候 `hou.html`**：二十四节气切换条，一页读完一个节气的三候、习俗、时令食单与诗句；地址带 `?i=` 参数，可收藏、可后退；
- **节气历 `calendar.html`**：春夏秋冬各六节，二十四张节气笺都是真实链接，当令节气带「当令」小签；
- **节气笺 `terms/*.html`**：24 个独立静态页面，每页含释义、诗句、三候、习俗、食单，以及上一节气 / 下一节气翻页与「回到节气盘」；
- **关于 `about.html`**：后记——结构、视觉、技术、数据出处与目录说明；
- **季节氛围**：春瓣、夏萤、秋叶、冬雪四种 Canvas 粒子随所选节气切换。

视觉定为「编辑杂志 × 东方长卷」：宣纸暖白 `#f3ede0` 打底，墨色正文，朱砂 `#b33a23` 作为唯一强调色；展示字与正文使用思源宋体 / 思源黑体，数字用 Palatino。

## 二、功能清单

| 功能 | 操作方式 | 实现说明 |
|---|---|---|
| 页面跳转 | 顶栏五个主导航、导览卡、面包屑、页尾「继续读」、翻页器 | 全部是真实 `<a href>` 链接，共 29 个页面；不依赖前端路由，前进后退、刷新、收藏单页都可用；当前页导航项带 `aria-current="page"` 与朱砂下划线 |
| 切换节气（圆盘） | 点击节点圆点或节气名，或用 `← → ↑ ↓`、`Home` / `End` | SVG 节点带 `role="button"`、`aria-pressed`，roving tabindex；透明热区把可点范围从 5.5px 圆点扩大到「圆点 + 节气名」 |
| 进入节气详情 | 再点一次已选节点 / 已选节点聚焦后按回车 / 点侧栏「展读全文」按钮 | 跳转到 `terms/<slug>.html`，如 `terms/dongzhi.html`；圆盘选中状态写入 `wheel.html?i=N` |
| 物候切换 | 点击 24 节气切换条中的任一项 | 跳转到 `hou.html?i=N`，页面标题、三候、习俗、食单、诗句、季色同步更新 |
| 节气历跳转 | 点击任一节气笺 | 跳转到对应 `terms/<slug>.html`；当令节气带 `.is-now` 与「当令」小签 |
| 节气笺翻页 | 页面底部「上一节气 / 下一节气」 | 按数据顺序循环，`rel="prev"` / `rel="next"`；中间是「回到节气盘」 |
| 当前节气入口 | 点击顶栏「当前节气」胶囊 | 由公共脚本按系统时间计算当前节气，链接到该节气详情页 |
| 倒计时 | 卷首自动 | 每秒刷新距下一节气的天 / 时 / 分 / 秒 |
| 二十四节气索引 | 卷首索引区点名字 | 四季分组，直接进入对应节气详情页；当令节气带「当令」标记 |
| 季节粒子 | 自动 | 依当前节气的季色切换春瓣、夏萤、秋叶、冬雪；页面隐藏时暂停动画 |
| 减少动效 | 系统开启「减少动态效果」 | 关闭粒子与位移动画，内容直接呈现 |
| 响应式 | 1120 / 980 / 820 / 760 / 680 / 560 / 520 断点 | 390 / 768 / 1440 三档无横向溢出；窄屏顶栏改为两行，主导航在第二行横向滑动，不会消失 |
| 无脚本兜底 | 禁用 JavaScript 时 | 卷首、节气盘、物候、节气历给出 `<noscript>` 提示与可点的替代入口；24 个节气详情页与关于页正文为纯静态 HTML，不依赖脚本 |

## 三、目录结构

```
solar-terms/
├── index.html              卷首：今日节气首屏 / 五页导览 / 二十四节气索引
├── wheel.html              节气盘：SVG 圆盘 + 侧栏释义 + 展读全文
├── hou.html                物候 · 风物：节气切换条 + 三候 + 习俗 / 食单 / 诗句
├── calendar.html           节气历：四季 × 六节气 = 24 张可跳转节气笺
├── about.html              关于长卷：结构 / 视觉 / 技术 / 数据 / 目录
├── terms/                  24 个节气详情页（由 build-terms.mjs 生成）
│   ├── lichun.html  yushui.html  jingzhe.html  chunfen.html  qingming.html  guyu.html
│   ├── lixia.html   xiaoman.html mangzhong.html xiazhi.html  xiaoshu.html  dashu.html
│   ├── liqiu.html   chushu.html  bailu.html    qiufen.html   hanlu.html   shuangjiang.html
│   └── lidong.html  xiaoxue.html daxue.html    dongzhi.html  xiaohan.html dahan.html
├── styles/
│   ├── fonts.css           @font-face：思源宋体 / 黑体子集（woff2，可变字重）
│   ├── tokens.css          设计令牌：色板、字阶、间距、阴影、动效曲线
│   ├── base.css            Reset、宣纸底纹、纸纹噪点、可访问性、入场动效与降级
│   ├── components.css      顶栏 / 卷首 / 节气盘 / 物候 / 节气历 / 页脚组件
│   └── pages.css           多页结构、移动端顶栏、导览卡、索引、节气详情页、后记
├── scripts/
│   ├── data.js             24 节气数据（唯一数据源）：三候、习俗、食单、诗句、公历近似日
│   ├── site.js             公共层：顶栏今日 / 当前节气、倒计时、粒子、滚动入场
│   ├── page-home.js        卷首渲染：今日节气、导览卡、节气索引
│   ├── page-wheel.js       节气盘：SVG 生成、选择、跳转、键盘操作
│   ├── page-hou.js         物候页：读取 ?i=、切换条、三候与风物渲染
│   ├── page-calendar.js    节气历：24 张链接卡片与当令标记
│   └── build-terms.mjs     Node 静态生成器：生成 terms/*.html（零依赖）
├── assets/fonts/           NotoSerifSC-var.woff2 / NotoSansSC-var.woff2（约 770 KB）
├── docs/screenshots/       README 页面预览截图（home / wheel / hou / calendar / term / mobile）
└── README.md
```

## 四、实现要点

1. **多页结构**：29 个 HTML 文件（卷首、节气盘、物候、节气历、关于 5 个功能页 + 24 个节气笺）平铺为真实页面跳转；每个页面只加载自己需要的样式与脚本（公共 `site.js` + 一个 `page-*.js`，节气详情页只有 `site.js`）。跨层相对路径用 `body[data-root]` 统一（根目录为 `""`，`terms/` 下为 `"../"`）。
2. **静态生成 24 个节气页**：`scripts/build-terms.mjs` 用 `new Function('window', code)` 读入 `data.js`，把每个节气的首屏、三候、习俗、食单、诗句、上一 / 下一节气链接写进 `terms/<slug>.html`（slug 由拼音去空格小写得到）。数据只维护一处；修改数据后运行 `node scripts/build-terms.mjs` 即可重新生成。生成脚本会校验数量必须为 24、slug 不得重复。
3. **公共层 `site.js`**：集中处理顶栏今日日期与「当前节气」胶囊链接、倒计时（仅当页面存在 `#cdDays` 时启用）、季节粒子、滚动入场（可重复调用，已处理的元素不再观察）；对外暴露 `window.SolarSite`（`termHref`、`findCurrentIndex`、`setSeason`、`initReveal` 等）。
4. **圆盘几何与热区**：`polar(r, deg)` 把极坐标换算成 SVG 坐标（`x = 320 + r·sinθ`，`y = 320 − r·cosθ`），立春位于正上方 0°，每 15° 一个节点；四季弧带用 SVG `A` 弧线命令绘制，各跨 75° 留 2.2° 间隙。每个节点内叠一个半径 26 的透明热区圆（`pointer-events: all`），节气名文字也设为可点，解决了原版只能点 5.5px 圆点的问题。
5. **时间定位**：`findCurrentIndex()` 逐个比较 24 个节气在当年 / 去年的近似公历起点，取不晚于当前时间的最近一个（即已交节的当前节气）；`findNext()` 取下一个未来起点驱动倒计时。跨年（1 月）边界已单独处理。
6. **可访问性**：语义地标（`header / main / nav / article / footer / section`）、每页 `skip-link`、面包屑 `aria-current="page"`、`aria-live` 播报切换与提示、圆盘节点 roving tabindex + 方向键 + 回车进入详情、可见 `:focus-visible` 描边、正文对比度不低于 4.5:1、支持 `prefers-reduced-motion`。
7. **不依赖网络**：字体、图标（内联 SVG data URI）、纸纹噪点（内联 SVG 滤镜）全部内置；`file://` 直接打开即可，因此脚本使用经典 `<script>` 而未用 ES Module（后者在 `file://` 下会被浏览器拦截）。
8. **字体自包含**：使用 `fonttools` 对系统安装的 Noto Serif SC / Noto Sans SC 可变字体做子集化（收集全站 HTML 与 JS 文本，共 1180 个字形），转为 woff2（约 436 KB + 334 KB），避免老师电脑没有思源字体时回退成宋体导致版式走样。

## 五、自测记录

以下结果均为本机实际运行所得（Edge 无头模式 + playwright-core 脚本，脚本位于 `.preview/multipage-check.mjs`）：

| 检查项 | 结果 |
|---|---|
| 页面总数 | 29（5 功能页 + 24 节气详情页） |
| 静态链接审计 | 全部 29 页的 `href` / `src` 解析到真实文件，断链 0 |
| 卷首 | 今日冬至；导览卡 5 张；索引 24 项、当令标记 1 项；倒计时走动；胶囊指向 `terms/dongzhi.html` |
| 卷首 → 节气盘 → 谷雨详情 → 立夏翻页 | 真实跳转成功；圆盘 24 节点；侧栏与 `?i=5` 同步；详情页上一节气清明、下一节气立夏 |
| 物候页 | 默认冬至、切换条 24 项；点「立春」跳 `hou.html?i=0`，标题与三候同步，全文链接为 `terms/lichun.html` |
| 节气历 | 24 张卡片均为 `<a href>`；当令冬至带「当令」；点击首张进入 `terms/lichun.html`，浏览器后退回到 `calendar.html` |
| 顶栏胶囊 | 从卷首点击进入 `terms/dongzhi.html` |
| 横向溢出 | 6 个代表页在 390 / 768 / 1440 三档均为 `scrollWidth === innerWidth` |
| 窄屏导航 | 390 / 768 宽度下主导航可见（高 42px），顶栏高 102px；1440 顶栏 68px |
| 字体加载 | 思源宋体 / 黑体子集均 `loaded` |
| 控制台 | 6 个代表页全程 0 报错、0 请求失败 |

## 六、数据来源与引用声明

- 三候名称依《月令七十二候集解》（元代吴澄）通行本整理，释义为自撰的白话说明；
- 节气公历日期取常年近似区间（如「12月21日 — 12月23日」），并以此近似日作为倒计时起点；**未接年年精确的交节时刻**，这是本作品的已知精度限制；
- 每个节气的诗句为名家名篇摘引，作者与篇名已标在诗笺下方（如杜甫《小至》、白居易《消暑》、陆游《时雨》等）；
- 习俗与时令食单综合南北常见说法，取大意，不作考据定论；
- 字体为 Noto Serif SC / Noto Sans SC，© Adobe / Google，SIL Open Font License 1.1（https://openfontlicense.org）。

本作品为课程作业，代码、文案组织与视觉设计均为原创；引用内容仅用于文化展示。

## 七、更新记录

- **2026-12-30 上线 GitHub**：仓库公开于 <https://github.com/CXK0753/solar-terms>，开启 GitHub Pages 在线预览（<https://cxk0753.github.io/solar-terms/>）；README 补充徽章、页面预览截图（`docs/screenshots/` 6 张，Edge 无头实拍）与预览链接。
- **2026-12-28 多页改版**：由单页长卷拆分为「卷首 / 节气盘 / 物候 / 节气历 / 关于」五个功能页 + 24 个节气详情页，新增导览卡、二十四节气索引、节气笺翻页器、面包屑与页尾「继续读」；窄屏顶栏改为两行以保留主导航；圆盘补透明热区；字体子集按全站文本重新生成（1180 字形，约 770 KB）。

## 八、已知不足与可以继续做的事

1. **交节精度**：目前用固定公历日近似，若继续做，可引入天文年历数据或逐年交节时刻表，让倒计时精确到分秒；
2. **内容深度**：每个节气只有一首诗、一条食单，可扩充为多首诗词、农事、养生与地域差异；
3. **模板复用**：5 个功能页的顶栏与页脚为手写复制，后续可把公共骨架也交给 Node 脚本生成，改一处即可全站生效；
4. **数据形态**：数据仍是 `data.js` 里的一个全局变量，后续可拆成 JSON；由于 `file://` 下 `fetch` 会被拦截，页面渲染仍可保留经典脚本读取；
5. **持久化**：圆盘与物候页已通过 `?i=` 写入地址栏，但尚未用 `localStorage` 记住上次阅读位置；
6. **更多无障碍细节**：可为 SVG 圆盘补充读屏可读的等价列表视图。
