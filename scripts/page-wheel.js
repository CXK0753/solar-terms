/* ============================================================
   节气盘脚本 · wheel.html
   渲染 SVG 圆盘、盘心文字、侧栏释义；点击节点查看释义，
   再次点击（或按回车）跳转到该节气详情页 terms/<slug>.html
   ============================================================ */
(function () {
  'use strict';

  var S = window.SolarSite;
  var TERMS = S.terms;
  if (!TERMS.length || !S.$('#wheelSvg')) return;

  var SEASON_WORD = { spring: '生', summer: '长', autumn: '收', winter: '藏' };
  var CX = 320, CY = 320;

  function polar(r, deg) {
    var rad = deg * Math.PI / 180;
    return [CX + r * Math.sin(rad), CY - r * Math.cos(rad)];
  }

  function readInitialIndex() {
    var m = /[?&]i=(\d+)/.exec(window.location.search || '');
    if (m) {
      var v = +m[1];
      if (v >= 0 && v < TERMS.length) return v;
    }
    return S.findCurrentIndex(new Date());
  }

  var state = { index: readInitialIndex() };

  function buildWheel() {
    var wheel = S.$('#wheelSvg');
    var parts = [];

    parts.push('<circle class="w-ring" cx="320" cy="320" r="298"/>');

    // 四季弧带（各跨 75°，留 2.2° 间隙）
    [
      ['spring', 0, 5], ['summer', 6, 11], ['autumn', 12, 17], ['winter', 18, 23]
    ].forEach(function (s) {
      var p1 = polar(238, s[1] * 15 + 2.2);
      var p2 = polar(238, s[2] * 15 - 2.2);
      parts.push(
        '<path class="w-arc" data-season="' + s[0] + '" d="M ' +
        p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) +
        ' A 238 238 0 0 1 ' + p2[0].toFixed(2) + ' ' + p2[1].toFixed(2) + '"/>'
      );
    });

    parts.push('<circle class="w-inner" cx="320" cy="320" r="182"/>');
    parts.push('<circle class="w-inner w-inner--dash" cx="320" cy="320" r="172"/>');

    ['spring', 'summer', 'autumn', 'winter'].forEach(function (key, i) {
      var p = polar(150, i * 90 + 37.5);
      parts.push(
        '<text class="w-season-char" data-season="' + key + '" x="' + p[0].toFixed(1) +
        '" y="' + p[1].toFixed(1) + '" text-anchor="middle" dominant-baseline="central">' +
        ['春', '夏', '秋', '冬'][i] + '</text>'
      );
    });

    // 24 个节点：可聚焦、可点击
    TERMS.forEach(function (t, i) {
      var ang = i * 15;
      var pn = polar(238, ang);
      var pl = polar(272, ang);
      var ph = polar(252, ang);
      parts.push(
        '<g class="node" data-index="' + i + '" role="button" tabindex="-1" aria-pressed="false" ' +
        'aria-label="' + S.escapeHtml(t.name + '，' + t.dateLabel + '，太阳黄经 ' + t.degree + ' 度') + '">' +
          '<circle class="node-hit" cx="' + ph[0].toFixed(2) + '" cy="' + ph[1].toFixed(2) + '" r="26"/>' +
          '<circle class="node-halo" cx="' + pn[0].toFixed(2) + '" cy="' + pn[1].toFixed(2) + '" r="12"/>' +
          '<circle class="node-dot" data-season="' + t.season + '" cx="' + pn[0].toFixed(2) + '" cy="' + pn[1].toFixed(2) + '" r="5.5"/>' +
          '<text class="node-label" x="' + pl[0].toFixed(2) + '" y="' + pl[1].toFixed(2) + '" text-anchor="middle" dominant-baseline="central">' +
            S.escapeHtml(t.name) +
          '</text>' +
        '</g>'
      );
    });

    // 朱砂指针
    parts.push(
      '<g class="needle" id="needle" aria-hidden="true">' +
        '<line class="needle-line" x1="320" y1="124" x2="320" y2="94"/>' +
        '<path d="M 320 126 L 311 148 L 329 148 Z"/>' +
      '</g>'
    );

    // 盘心文字
    parts.push(
      '<g aria-hidden="true">' +
        '<text class="wc-ord" id="wcOrd" x="320" y="252" text-anchor="middle">第 22 节气</text>' +
        '<text class="wc-name" id="wcName" x="320" y="344" text-anchor="middle">冬至</text>' +
        '<text class="wc-date" id="wcDate" x="320" y="386" text-anchor="middle">12.21 — 12.23</text>' +
        '<text class="wc-degree" id="wcDegree" x="320" y="410" text-anchor="middle">太阳黄经 270°</text>' +
      '</g>'
    );

    wheel.innerHTML = parts.join('');
  }

  function renderWheel() {
    var t = TERMS[state.index];
    S.$$('#wheelSvg .node').forEach(function (g, k) {
      var on = k === state.index;
      g.classList.toggle('is-active', on);
      g.setAttribute('aria-pressed', on ? 'true' : 'false');
      g.setAttribute('tabindex', on ? '0' : '-1');
    });
    var needle = S.$('#needle');
    if (needle) needle.style.transform = 'rotate(' + (state.index * 15) + 'deg)';
    S.$('#wcOrd').textContent = '第 ' + t.n + ' 节气';
    S.$('#wcName').textContent = t.name;
    S.$('#wcDate').textContent = S.toShortDate(t.dateLabel);
    S.$('#wcDegree').textContent = '太阳黄经 ' + t.degree + '°';
  }

  function renderPanel(t) {
    S.$('#panelIndex').textContent = '第 ' + t.n + ' 节气 · 共 24';
    S.$('#panelName').textContent = t.name;
    S.$('#panelDesc').textContent = t.desc;
    S.$('#panelDegree').textContent = t.degree + '°';
    S.$('#panelDate').textContent = S.toShortDate(t.dateLabel);
    S.$('#panelSeason').textContent = t.seasonZh + ' · ' + SEASON_WORD[t.season];
    var link = S.$('#panelLink');
    if (link) {
      link.setAttribute('href', S.termHref(state.index));
      link.setAttribute('aria-label', '展读「' + t.name + '」全文');
      var label = S.$('#panelLinkText');
      if (label) label.textContent = '展读「' + t.name + '」全文';
    }
  }

  function select(i, source) {
    i = ((i % 24) + 24) % 24;
    state.index = i;
    var t = TERMS[i];
    renderWheel();
    renderPanel(t);
    S.setSeason(t.season);
    if (source !== 'init') {
      S.$('#live').textContent = '已选 ' + t.name + '，' + t.tagline + '。再点一次或按回车进入详情页。';
    }
    if (window.history && window.history.replaceState) {
      try { window.history.replaceState(null, '', 'wheel.html?i=' + i); } catch (e) { /* file:// 下个别浏览器限制，忽略 */ }
    }
  }

  function goTerm(i) {
    window.location.href = S.termHref(i);
  }

  function bindWheel() {
    var wheel = S.$('#wheelSvg');

    wheel.addEventListener('click', function (e) {
      var g = e.target.closest ? e.target.closest('.node') : null;
      if (!g) return;
      var idx = +g.dataset.index;
      if (idx === state.index) goTerm(idx);
      else select(idx, 'wheel');
    });

    wheel.addEventListener('keydown', function (e) {
      var g = e.target.closest ? e.target.closest('.node') : null;
      if (!g) return;
      var idx = +g.dataset.index;
      var next = null;

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % 24;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx + 23) % 24;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = 23;
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (idx === state.index) goTerm(idx);
        else select(idx, 'wheel');
        return;
      }

      if (next !== null) {
        e.preventDefault();
        select(next, 'wheel');
        var ng = S.$$('#wheelSvg .node')[next];
        if (ng) ng.focus();
      }
    });
  }

  function init() {
    buildWheel();
    bindWheel();
    select(state.index, 'init');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
