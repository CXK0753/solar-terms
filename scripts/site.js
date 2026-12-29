/* ============================================================
   公共层 · 时序长卷（多页站点）
   职责：顶栏今日 / 当前节气链接、倒计时、季节粒子、滚动入场
   所有页面共用；页面专属逻辑在 scripts/page-*.js。
   无外部依赖，classic script，可直接 file:// 打开。
   ============================================================ */
(function () {
  'use strict';

  var TERMS = window.SOLAR_TERMS || [];
  if (!TERMS.length) return;

  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var TAU = Math.PI * 2;
  var root = document.body.getAttribute('data-root') || '';
  var particles = null;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toShortDate(label) {
    return label.replace(/(\d+)月(\d+)日/g, '$1.$2');
  }
  function slug(t) {
    return String(t.pinyin).toLowerCase().replace(/\s+/g, '');
  }
  /* 节气详情页路径：terms/<slug>.html，base 默认为当前页面所在深度前缀 */
  function termHref(i, base) {
    var t = TERMS[((i % TERMS.length) + TERMS.length) % TERMS.length];
    return (base === undefined ? root : base) + 'terms/' + slug(t) + '.html';
  }

  /* ---------- 时间：当前节气与下一节气 ---------- */
  function startOf(term, year) {
    return new Date(year, term.start[0] - 1, term.start[1], 0, 0, 0, 0);
  }

  function findCurrentIndex(now) {
    var best = 0, bestTime = -Infinity;
    TERMS.forEach(function (t, i) {
      var d = startOf(t, now.getFullYear());
      if (d.getTime() > now.getTime()) d = startOf(t, now.getFullYear() - 1);
      if (d.getTime() > bestTime) { bestTime = d.getTime(); best = i; }
    });
    return best;
  }

  function findNext(now) {
    var best = null, bestTime = Infinity;
    TERMS.forEach(function (t, i) {
      var d = startOf(t, now.getFullYear());
      if (d.getTime() <= now.getTime()) d = startOf(t, now.getFullYear() + 1);
      if (d.getTime() < bestTime) { bestTime = d.getTime(); best = { index: i, at: d }; }
    });
    return best;
  }

  /* ---------- 季色：body[data-season] 与粒子同步 ---------- */
  function setSeason(season) {
    document.body.setAttribute('data-season', season);
    if (particles) particles.setSeason(season);
  }

  /* ---------- 顶栏：今日日期与「当前节气」入口 ---------- */
  function initChrome() {
    var now = new Date();
    var idx = findCurrentIndex(now);
    var t = TERMS[idx];

    var todayEl = $('#todayLabel');
    if (todayEl) todayEl.textContent = (now.getMonth() + 1) + '月' + now.getDate() + '日';

    var chip = $('#nowChip');
    if (chip) {
      var nameEl = $('#nowTerm');
      if (nameEl) nameEl.textContent = t.name;
      chip.setAttribute('href', termHref(idx));
      chip.setAttribute('title', '当前节气：' + t.name + '，查看详情');
      chip.setAttribute('aria-label', '当前节气：' + t.name + '，查看详情');
    }
  }

  /* ---------- 倒计时（仅卷首存在 #cdDays 时启用） ---------- */
  function initCountdown() {
    if (!$('#cdDays')) return;
    function tick() {
      var now = new Date();
      var n = findNext(now);
      var diff = Math.max(0, n.at.getTime() - now.getTime());
      var s = Math.floor(diff / 1000);
      $('#cdDays').textContent = pad2(Math.floor(s / 86400));
      $('#cdHours').textContent = pad2(Math.floor((s % 86400) / 3600));
      $('#cdMins').textContent = pad2(Math.floor((s % 3600) / 60));
      $('#cdSecs').textContent = pad2(s % 60);
      $('#nextName').textContent = TERMS[n.index].name;
    }
    tick();
    window.setInterval(tick, 1000);
  }

  /* ---------- 季节粒子：春瓣 / 夏萤 / 秋叶 / 冬雪 ---------- */
  function createParticles() {
    var canvas = $('#particles');
    if (!canvas || reduceMotion) return null;
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return null;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, list = [], raf = 0, last = 0, running = false;
    var bodySeason = document.body.getAttribute('data-season');
    var season = bodySeason || TERMS[findCurrentIndex(new Date())].season;

    var COLORS = {
      winter: ['rgba(86, 113, 138, 0.42)', 'rgba(110, 132, 152, 0.36)'],
      spring: ['rgba(190, 122, 128, 0.42)', 'rgba(210, 152, 150, 0.36)'],
      summer: ['rgba(214, 154, 62, 0.9)'],
      autumn: ['rgba(170, 112, 56, 0.46)', 'rgba(148, 88, 44, 0.40)', 'rgba(186, 146, 64, 0.42)']
    };

    function rnd(a, b) { return a + Math.random() * (b - a); }

    function make() {
      var p = {
        x: Math.random() * W,
        y: Math.random() * H,
        r: rnd(2, 5),
        vx: rnd(-0.22, 0.22),
        vy: rnd(0.28, 0.75),
        rot: rnd(0, TAU),
        vr: rnd(-0.012, 0.012),
        sway: rnd(0.35, 1.1),
        phase: rnd(0, TAU),
        speed: rnd(0.4, 1.1),
        color: ''
      };
      var cs;
      if (season === 'winter') {
        p.r = rnd(1.3, 3.4);
        p.vy = rnd(0.3, 0.85);
        p.vx = rnd(-0.1, 0.1);
        cs = COLORS.winter;
      } else if (season === 'spring') {
        p.r = rnd(3.2, 6);
        p.vy = rnd(0.3, 0.7);
        cs = COLORS.spring;
      } else if (season === 'summer') {
        p.r = rnd(1.1, 2.2);
        p.vx = rnd(-0.18, 0.18);
        p.vy = rnd(-0.16, 0.16);
        cs = COLORS.summer;
      } else {
        p.r = rnd(3.6, 6.5);
        p.vy = rnd(0.34, 0.8);
        cs = COLORS.autumn;
      }
      p.color = cs[Math.floor(Math.random() * cs.length)];
      return p;
    }

    function seed() {
      var count = Math.max(16, Math.min(46, Math.round(W / 40)));
      list = [];
      for (var i = 0; i < count; i++) list.push(make());
    }

    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    function drawLeaf(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(-p.r, 0);
      ctx.quadraticCurveTo(0, -p.r * 0.72, p.r, 0);
      ctx.quadraticCurveTo(0, p.r * 0.72, -p.r, 0);
      ctx.fill();
      ctx.restore();
    }

    function drawSnow(p) {
      ctx.beginPath();
      ctx.fillStyle = p.color;
      ctx.arc(p.x, p.y, p.r, 0, TAU);
      ctx.fill();
    }

    function drawFirefly(p, now) {
      var flicker = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(now * 0.0018 * p.speed + p.phase));
      ctx.save();
      ctx.globalAlpha = flicker;
      ctx.fillStyle = p.color;
      ctx.shadowColor = 'rgba(224, 166, 70, 0.9)';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    function step(now) {
      var dt = Math.min(48, now - last || 16.7);
      last = now;
      var ds = dt / 16.667;
      ctx.clearRect(0, 0, W, H);

      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        if (season === 'summer') {
          p.x += (p.vx + Math.sin(now * 0.0004 * p.speed + p.phase) * 0.18) * ds;
          p.y += (p.vy + Math.cos(now * 0.00035 * p.speed + p.phase) * 0.16) * ds;
          if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
          if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20;
          drawFirefly(p, now);
        } else {
          p.y += p.vy * ds;
          p.x += (p.vx + Math.sin(now * 0.0006 * p.speed + p.phase) * p.sway * 0.30) * ds;
          p.rot += p.vr * ds;
          if (p.y > H + 24) { p.y = -24; p.x = Math.random() * W; }
          if (p.x < -30) p.x = W + 24; else if (p.x > W + 30) p.x = -24;

          if (season === 'spring') drawPetal(p);
          else if (season === 'autumn') drawLeaf(p);
          else drawSnow(p);
        }
      }
      raf = window.requestAnimationFrame(step);
    }

    function start() {
      if (running) return;
      running = true;
      last = performance.now();
      raf = window.requestAnimationFrame(step);
    }

    function stop() {
      running = false;
      window.cancelAnimationFrame(raf);
    }

    function setSeason(next) {
      if (!next || next === season) return;
      season = next;
      seed();
    }

    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 160);
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });

    resize();
    start();

    return { setSeason: setSeason };
  }

  /* ---------- 滚动入场（可重复调用，已处理的元素不会重复观察） ---------- */
  function initReveal() {
    var els = $$('.reveal').filter(function (el) {
      return !el.hasAttribute('data-rv') && !el.classList.contains('is-in');
    });
    if (!els.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-in'); el.setAttribute('data-rv', '1'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          entry.target.setAttribute('data-rv', '1');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  window.SolarSite = {
    terms: TERMS,
    $: $, $$: $$,
    pad2: pad2,
    escapeHtml: escapeHtml,
    toShortDate: toShortDate,
    slug: slug,
    termHref: termHref,
    findCurrentIndex: findCurrentIndex,
    findNext: findNext,
    reduceMotion: reduceMotion,
    setSeason: setSeason,
    initReveal: initReveal
  };

  function boot() {
    initChrome();
    initCountdown();
    particles = createParticles();
    initReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
