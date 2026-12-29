/* ============================================================
   节气历脚本 · calendar.html
   四季 × 六节气 = 24 张可跳转的节气笺（<a href="terms/<slug>.html">）
   当前节气加 .is-now 标记
   ============================================================ */
(function () {
  'use strict';

  var S = window.SolarSite;
  var TERMS = S.terms;
  if (!TERMS.length || !S.$('#calendarGrid')) return;

  function buildCalendar() {
    var nowIdx = S.findCurrentIndex(new Date());
    var seasons = [
      { key: 'spring', zh: '春', range: '立春 — 谷雨', from: 0 },
      { key: 'summer', zh: '夏', range: '立夏 — 大暑', from: 6 },
      { key: 'autumn', zh: '秋', range: '立秋 — 霜降', from: 12 },
      { key: 'winter', zh: '冬', range: '立冬 — 大寒', from: 18 }
    ];

    S.$('#calendarGrid').innerHTML = seasons.map(function (s) {
      var cards = '';
      for (var k = 0; k < 6; k++) {
        var i = s.from + k;
        var t = TERMS[i];
        if (!t) continue;
        var cur = i === nowIdx;
        cards +=
          '<a class="term-card' + (cur ? ' is-now' : '') + '" href="' + S.termHref(i, '') + '" data-season="' + t.season + '"' +
          ' aria-label="' + S.escapeHtml(t.name + '，' + t.dateLabel + (cur ? '，当前节气' : '')) + '">' +
            '<span class="term-card-num">' + S.pad2(t.n) + (cur ? '<i class="term-card-now">当令</i>' : '') + '</span>' +
            '<span class="term-card-name">' + S.escapeHtml(t.name) + '</span>' +
            '<span class="term-card-date">' + S.escapeHtml(S.toShortDate(t.dateLabel).split(' — ')[0]) + '</span>' +
            '<span class="term-card-go" aria-hidden="true">展读 →</span>' +
          '</a>';
      }
      return '<section class="season-block reveal" data-season="' + s.key + '" aria-label="' + s.zh + '季六节气">' +
        '<div class="season-label"><span class="season-char">' + s.zh + '</span>' +
        '<span class="season-range">' + s.range + '</span></div>' +
        '<div class="season-terms">' + cards + '</div>' +
      '</section>';
    }).join('');
  }

  function init() {
    buildCalendar();
    S.initReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
