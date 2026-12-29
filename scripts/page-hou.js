/* ============================================================
   物候页脚本 · hou.html
   ?i=N 指定节气（缺省取当前节气）；渲染 24 节气切换条、三候、
   习俗、食单与诗句
   ============================================================ */
(function () {
  'use strict';

  var S = window.SolarSite;
  var TERMS = S.terms;
  if (!TERMS.length || !S.$('#houSwitcher')) return;

  function readIndex() {
    var m = /[?&]i=(\d+)/.exec(window.location.search || '');
    if (m) {
      var v = +m[1];
      if (v >= 0 && v < TERMS.length) return v;
    }
    return S.findCurrentIndex(new Date());
  }

  function renderSwitcher(idx) {
    S.$('#houSwitcher').innerHTML = TERMS.map(function (t, i) {
      var on = i === idx;
      return '<a class="switch-link' + (on ? ' is-active' : '') + '" data-season="' + t.season + '" href="hou.html?i=' + i + '"' +
        (on ? ' aria-current="true"' : '') + '>' + S.escapeHtml(t.name) + '</a>';
    }).join('');
  }

  function renderTerm(t, idx) {
    document.title = '物候 · ' + t.name + ' — 时序长卷';
    S.$('#houIndex').textContent = '第 ' + t.n + ' 节气 · 共 24 · ' + t.seasonZh;
    S.$('#houTermName').textContent = t.name;
    S.$('#houTermTagline').textContent = t.tagline;
    S.$('#houTermDesc').textContent = t.desc;

    var link = S.$('#houTermLink');
    if (link) link.setAttribute('href', S.termHref(idx, ''));

    S.$('#houList').innerHTML = t.hou.map(function (h, i) {
      return '<li class="hou-row">' +
        '<span class="hou-row-idx">' + S.pad2(i + 1) + '</span>' +
        '<div class="hou-row-body">' +
          '<h3 class="hou-row-name">' + S.escapeHtml(h[0]) + '</h3>' +
          '<p class="hou-row-note">' + S.escapeHtml(h[1]) + '</p>' +
        '</div>' +
      '</li>';
    }).join('');

    S.$('#customsList').innerHTML = t.customs.map(function (c) {
      return '<li>' + S.escapeHtml(c) + '</li>';
    }).join('');

    S.$('#foodText').textContent = t.food;

    S.$('#houPoem').innerHTML = t.poem.lines.map(function (line) {
      return '<p>' + S.escapeHtml(line) + '</p>';
    }).join('');
    S.$('#houPoemSource').textContent = t.poem.author + '《' + t.poem.title + '》';

    S.setSeason(t.season);
    S.$('#live').textContent = '已切换到 ' + t.name + '，' + t.tagline;
  }

  function init() {
    var idx = readIndex();
    renderSwitcher(idx);
    renderTerm(TERMS[idx], idx);
    S.initReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
