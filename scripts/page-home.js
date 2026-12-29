/* ============================================================
   卷首脚本 · index.html
   渲染当前节气首屏、导览卡「今日节气笺」与二十四节气索引
   ============================================================ */
(function () {
  'use strict';

  var S = window.SolarSite;
  var TERMS = S.terms;
  if (!TERMS.length) return;

  var HOU_ORD = ['一候', '二候', '三候'];
  var SEASON_WORD = { spring: '生', summer: '长', autumn: '收', winter: '藏' };

  function renderHero(t) {
    S.$('#heroIndex').textContent = '第 ' + t.n + ' 节气';
    S.$('#heroSeason').textContent = t.seasonZh;
    S.$('#heroName').textContent = t.name;
    S.$('#heroPinyin').textContent = t.pinyin;
    S.$('#heroDate').textContent = t.dateLabel;
    S.$('#heroDegree').textContent = t.degree + '°';
    S.$('#heroTagline').textContent = t.tagline;

    S.$('#heroPoem').innerHTML = t.poem.lines.map(function (line) {
      return '<p class="poem-line">' + S.escapeHtml(line) + '</p>';
    }).join('');
    S.$('#heroPoemSource').textContent = t.poem.author + '《' + t.poem.title + '》';

    S.$('#heroHou').innerHTML = t.hou.map(function (h, i) {
      return '<li class="hou-item">' +
        '<span class="hou-ord">' + HOU_ORD[i] + '</span>' +
        '<h3 class="hou-name">' + S.escapeHtml(h[0]) + '</h3>' +
        '<p class="hou-note">' + S.escapeHtml(h[1]) + '</p>' +
        '</li>';
    }).join('');

    S.$('#heroWatermark').textContent = t.seasonZh;
    S.setSeason(t.season);
  }

  function renderTodayGuide(t, idx) {
    var link = S.$('#todayGuideLink');
    if (!link) return;
    link.setAttribute('href', S.termHref(idx));
    S.$('#todayGuideName').textContent = t.name;
    S.$('#todayGuideText').textContent =
      t.dateLabel + ' · 第 ' + t.n + ' 节气 · 太阳黄经 ' + t.degree + '° · ' + t.seasonZh + '（' + SEASON_WORD[t.season] + '）';
    var more = S.$('#todayGuideMore');
    if (more) more.textContent = '展读「' + t.name + '」';
  }

  function renderTermIndex(nowIdx) {
    var host = S.$('#termIndex');
    if (!host) return;
    var seasons = [
      { key: 'spring', zh: '春', from: 0 },
      { key: 'summer', zh: '夏', from: 6 },
      { key: 'autumn', zh: '秋', from: 12 },
      { key: 'winter', zh: '冬', from: 18 }
    ];
    host.innerHTML = seasons.map(function (s) {
      var links = '';
      for (var k = 0; k < 6; k++) {
        var i = s.from + k;
        var t = TERMS[i];
        if (!t) continue;
        var cur = i === nowIdx;
        links +=
          '<a class="index-link' + (cur ? ' is-now' : '') + '" href="' + S.termHref(i) + '"' +
          (cur ? ' aria-current="true"' : '') + '>' +
          '<span class="index-num">' + S.pad2(t.n) + '</span>' + S.escapeHtml(t.name) +
          '</a>';
      }
      return '<div class="index-group" data-season="' + s.key + '">' +
        '<span class="index-season" aria-hidden="true">' + s.zh + '</span>' +
        '<div class="index-links">' + links + '</div>' +
      '</div>';
    }).join('');
  }

  function init() {
    var nowIdx = S.findCurrentIndex(new Date());
    var t = TERMS[nowIdx];
    renderHero(t);
    renderTodayGuide(t, nowIdx);
    renderTermIndex(nowIdx);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
