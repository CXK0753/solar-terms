#!/usr/bin/env node
/* ============================================================
   静态生成器 · terms/<slug>.html
   读取 scripts/data.js（唯一数据源），在 terms/ 下生成
   24 个节气详情页。零依赖，Node 18+。
   用法：node scripts/build-terms.mjs
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TERMS_DIR = path.join(ROOT, 'terms');

function loadTerms() {
  const code = fs.readFileSync(path.join(ROOT, 'scripts', 'data.js'), 'utf8');
  const sandbox = {};
  new Function('window', code)(sandbox);
  return sandbox.SOLAR_TERMS || [];
}

const SEASON_WORD = { spring: '生', summer: '长', autumn: '收', winter: '藏' };
const HOU_ORD = ['一候', '二候', '三候'];

function slugOf(t) {
  return String(t.pinyin).toLowerCase().replace(/\s+/g, '');
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='6' fill='%23b33a23'/%3E%3Ctext x='32' y='44' font-family='serif' font-size='38' font-weight='700' fill='%23f3ede0' text-anchor='middle'%3E%E8%8A%82%3C/text%3E%3C/svg%3E";

function renderPage(t, i, all) {
  const prev = all[(i - 1 + all.length) % all.length];
  const next = all[(i + 1) % all.length];
  const desc = `${t.name}（第 ${t.n} 节气，${t.seasonZh}）：${t.tagline}。${t.desc}`;

  const houHero = t.hou.map((h, k) =>
    `<li class="hou-item">` +
      `<span class="hou-ord">${HOU_ORD[k]}</span>` +
      `<h3 class="hou-name">${esc(h[0])}</h3>` +
      `<p class="hou-note">${esc(h[1])}</p>` +
    `</li>`
  ).join('\n          ');

  const houRows = t.hou.map((h, k) =>
    `<li class="hou-row">` +
      `<span class="hou-row-idx">${String(k + 1).padStart(2, '0')}</span>` +
      `<div class="hou-row-body">` +
        `<h3 class="hou-row-name">${esc(h[0])}</h3>` +
        `<p class="hou-row-note">${esc(h[1])}</p>` +
      `</div>` +
    `</li>`
  ).join('\n            ');

  const poemLines = t.poem.lines.map((line) =>
    `<p class="poem-line">${esc(line)}</p>`
  ).join('\n            ');

  const customs = t.customs.map((c) => `<li>${esc(c)}</li>`).join('\n                ');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(t.name)} · 二十四节气 — 时序长卷</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="theme-color" content="#f3ede0">
  <link rel="icon" href="${FAVICON}">
  <link rel="stylesheet" href="../styles/fonts.css">
  <link rel="stylesheet" href="../styles/tokens.css">
  <link rel="stylesheet" href="../styles/base.css">
  <link rel="stylesheet" href="../styles/components.css">
  <link rel="stylesheet" href="../styles/pages.css">
</head>
<body data-season="${t.season}" data-root="../" data-page="term">

  <a class="skip-link" href="#main">跳到正文</a>
  <canvas id="particles" aria-hidden="true"></canvas>
  <div class="grain" aria-hidden="true"></div>

  <header class="topbar" id="topbar">
    <div class="wrap topbar-inner">
      <a class="brand" href="../index.html" aria-label="时序 · 二十四节气长卷，回到卷首">
        <span class="brand-seal" aria-hidden="true">廿四</span>
        <span class="brand-name">时序<i>·</i>节气长卷</span>
      </a>
      <nav class="nav" aria-label="主导航">
        <a href="../index.html">卷首</a>
        <a href="../wheel.html">节气盘</a>
        <a href="../hou.html">物候</a>
        <a href="../calendar.html">节气历</a>
        <a href="../about.html">关于</a>
      </nav>
      <div class="topbar-meta">
        <span class="today" id="todayLabel">12月28日</span>
        <a class="now-chip" id="nowChip" href="dongzhi.html" title="查看当前节气">
          <i aria-hidden="true"></i><span id="nowTerm">冬至</span>
        </a>
      </div>
    </div>
  </header>

  <main id="main" tabindex="-1">

    <article class="term-page" data-term="${slugOf(t)}">

      <!-- ============ 节气首屏 ============ -->
      <header class="term-hero" aria-labelledby="heroName">
        <span class="hero-watermark" aria-hidden="true">${t.seasonZh}</span>
        <div class="wrap">
          <nav class="crumbs" aria-label="面包屑">
            <a href="../index.html">卷首</a>
            <span class="crumb-sep" aria-hidden="true">/</span>
            <a href="../calendar.html">节气历</a>
            <span class="crumb-sep" aria-hidden="true">/</span>
            <span aria-current="page">${esc(t.name)}</span>
          </nav>

          <div class="hero-grid">
            <div class="hero-main">
              <p class="eyebrow rise" style="--d:60ms">
                <span class="eyebrow-rule" aria-hidden="true"></span>
                <span>第 ${t.n} 节气</span>
                <span class="eyebrow-sep" aria-hidden="true">/</span>
                <span>共 24</span>
                <span class="eyebrow-sep" aria-hidden="true">/</span>
                <span>${t.seasonZh}</span>
              </p>
              <h1 class="term-name rise" id="heroName" tabindex="-1" style="--d:130ms">${esc(t.name)}</h1>
              <p class="term-pinyin rise" style="--d:200ms">${esc(t.pinyin)}</p>
              <p class="term-meta rise" style="--d:260ms">
                <span>${esc(t.dateLabel)}</span>
                <span class="meta-dot" aria-hidden="true"></span>
                <span>太阳黄经 ${t.degree}°</span>
                <span class="meta-dot" aria-hidden="true"></span>
                <span>${t.seasonZh} · ${SEASON_WORD[t.season]}</span>
              </p>
              <p class="term-tagline rise" style="--d:310ms">${esc(t.tagline)}</p>
              <p class="term-desc rise" style="--d:360ms">${esc(t.desc)}</p>
            </div>

            <aside class="hero-poem rise" style="--d:300ms" aria-label="节气诗句">
              <div class="poem-vertical">
                ${poemLines}
              </div>
              <div class="poem-foot">
                <p class="poem-source">${esc(t.poem.author)}《${esc(t.poem.title)}》</p>
                <span class="seal" aria-hidden="true">诗</span>
              </div>
            </aside>
          </div>
        </div>

        <div class="wrap">
          <ol class="hero-hou rise" style="--d:440ms" aria-label="${esc(t.name)}三候">
          ${houHero}
          </ol>
        </div>
      </header>

      <!-- ============ 三候与风物 ============ -->
      <section class="section section-tint" aria-labelledby="hou-title">
        <div class="wrap">
          <header class="section-head reveal">
            <p class="section-kicker">物候 · 风物</p>
            <h2 class="section-title" id="hou-title">一候一候，<br>读尽这一气</h2>
            <p class="section-lede">五日为一候，三候为一气。以下是${esc(t.name)}的三候、习俗与时令食单；${esc(t.tagline)}。</p>
          </header>

          <div class="hou-layout">
            <ol class="hou-list reveal" aria-label="${esc(t.name)}三候">
            ${houRows}
            </ol>

            <aside class="hou-side reveal" style="--rd:140ms">
              <div class="side-block">
                <h3>习俗</h3>
                <ul class="customs">
                ${customs}
                </ul>
              </div>
              <div class="side-block">
                <h3>时令食单</h3>
                <p class="food-text">${esc(t.food)}</p>
              </div>
              <div class="side-block">
                <h3>卷中提示</h3>
                <p class="side-note">三候取自《月令七十二候集解》通行本；习俗与食单因南北风土而异，取其大意而已。</p>
              </div>
              <div class="side-block">
                <h3>对照阅读</h3>
                <p><a class="text-link" href="../hou.html?i=${i}">在物候页切换其余节气 <i aria-hidden="true">→</i></a></p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <!-- ============ 上一节气 / 下一节气 ============ -->
      <nav class="wrap term-pager" aria-label="相邻节气">
        <a class="pager-link pager-prev" href="${slugOf(prev)}.html" rel="prev">
          <span class="pager-dir">← 上一节气</span>
          <span class="pager-name">${esc(prev.name)}</span>
        </a>
        <a class="pager-home" href="../wheel.html">回到节气盘</a>
        <a class="pager-link pager-next" href="${slugOf(next)}.html" rel="next">
          <span class="pager-dir">下一节气 →</span>
          <span class="pager-name">${esc(next.name)}</span>
        </a>
      </nav>

    </article>

  </main>

  <footer class="footer">
    <div class="wrap footer-inner">
      <div class="footer-brand">
        <span class="seal seal--lg" aria-hidden="true">时序</span>
        <div>
          <p class="footer-title">二十四节气 · 时序长卷</p>
          <p class="footer-note">日期为公历常值近似，交节时刻每年略有出入；三候据《月令七十二候集解》，诗句为各家名篇摘引，供文化赏读。</p>
        </div>
      </div>
      <a class="to-top" href="../index.html"><span aria-hidden="true">↑</span>回到卷首</a>
    </div>
  </footer>

  <script src="../scripts/data.js"></script>
  <script src="../scripts/site.js"></script>
</body>
</html>
`;
}

function main() {
  const terms = loadTerms();
  if (terms.length !== 24) {
    console.error(`[build-terms] 预期 24 个节气，实际读到 ${terms.length} 个，已中止。`);
    process.exit(1);
  }
  fs.mkdirSync(TERMS_DIR, { recursive: true });

  const slugs = new Set();
  terms.forEach((t) => {
    const s = slugOf(t);
    if (slugs.has(s)) throw new Error('slug 重复：' + s);
    slugs.add(s);
  });

  terms.forEach((t, i) => {
    const file = path.join(TERMS_DIR, slugOf(t) + '.html');
    fs.writeFileSync(file, renderPage(t, i, terms), 'utf8');
  });

  console.log(`[build-terms] 已生成 ${terms.length} 个节气详情页 → ${path.relative(ROOT, TERMS_DIR)}/`);
  console.log('[build-terms] ' + terms.map((t) => slugOf(t)).join(', '));
}

main();
