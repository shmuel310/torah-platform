// ============================================================================
// STUDIES/PATRIARCHS-LIFESPAN.JS — Native Unified Genesis Patriarchs Lifespan
// 100% Bilingual (繁體中文 / English) · Exact MT Chronology · Exegesis Bridges
// ============================================================================

window.StudyPatriarchsLifespan = (function () {
  const PATRIARCHS = [
    { zh: '亞當',     en: 'Adam',       gen: 1,  birth: 1,    death: 930,  note: '',           vk: 'GEN:5:3' },
    { zh: '塞特',     en: 'Seth',       gen: 2,  birth: 130,  death: 1042, note: '',           vk: 'GEN:5:6' },
    { zh: '以挪士',   en: 'Enos',       gen: 3,  birth: 235,  death: 1140, note: '',           vk: 'GEN:5:9' },
    { zh: '該南',     en: 'Cainan',     gen: 4,  birth: 325,  death: 1242, note: '',           vk: 'GEN:5:12' },
    { zh: '瑪勒列',   en: 'Mahalalel',  gen: 5,  birth: 395,  death: 1290, note: '',           vk: 'GEN:5:15' },
    { zh: '雅列',     en: 'Jared',      gen: 6,  birth: 460,  death: 1422, note: '',           vk: 'GEN:5:18' },
    { zh: '以諾',     en: 'Enoch',      gen: 7,  birth: 622,  death: 987,  note: 'translated', vk: 'GEN:5:24' },
    { zh: '瑪土撒拉', en: 'Methuselah', gen: 8,  birth: 687,  death: 1656, note: '',           vk: 'GEN:5:27' },
    { zh: '拉麥',     en: 'Lamech',     gen: 9,  birth: 874,  death: 1651, note: '',           vk: 'GEN:5:28' },
    { zh: '挪亞',     en: 'Noah',       gen: 10, birth: 1056, death: 2006, note: '',           vk: 'GEN:5:29' },
    { zh: '閃',       en: 'Shem',       gen: 11, birth: 1558, death: 2158, note: '',           vk: 'GEN:11:10' },
    { zh: '亞法撒',   en: 'Arpachshad', gen: 12, birth: 1658, death: 2096, note: '',           vk: 'GEN:11:12' },
    { zh: '沙拉',     en: 'Salah',      gen: 13, birth: 1693, death: 2126, note: '',           vk: 'GEN:11:14' },
    { zh: '希伯',     en: 'Eber',       gen: 14, birth: 1723, death: 2187, note: '',           vk: 'GEN:11:16' },
    { zh: '法勒',     en: 'Peleg',      gen: 15, birth: 1757, death: 1996, note: '',           vk: 'GEN:11:18' },
    { zh: '拉吳',     en: 'Reu',        gen: 16, birth: 1787, death: 2026, note: '',           vk: 'GEN:11:20' },
    { zh: '西鹿',     en: 'Serug',      gen: 17, birth: 1819, death: 2049, note: '',           vk: 'GEN:11:22' },
    { zh: '拿鶴',     en: 'Nahor',      gen: 18, birth: 1849, death: 1997, note: '',           vk: 'GEN:11:24' },
    { zh: '他拉',     en: 'Terah',      gen: 19, birth: 1878, death: 2083, note: '',           vk: 'GEN:11:26' },
    { zh: '亞伯蘭',   en: 'Abram',      gen: 20, birth: 2008, death: 2183, note: '',           vk: 'GEN:25:7' },
    { zh: '以實瑪利', en: 'Ishmael',    gen: 21, birth: 2094, death: 2231, note: '',           vk: 'GEN:25:17' }
  ];

  const NOTES = [
    { ref_zh: '創 5:24', ref_en: 'Gen 5:24', vk: 'GEN:5:24',
      zh: '以諾與上帝同行，被上帝取去，享年 365 歲，圖中以紫色標記，非正常死亡。',
      en: 'Enoch walked with God and was taken at age 365 (marked in violet)—not an ordinary death.' },
    { ref_zh: '創 5:27', ref_en: 'Gen 5:27', vk: 'GEN:5:27',
      zh: '瑪土撒拉享年 969 歲，為聖經最長壽者；其卒年 AM 1656 與大洪水同年。',
      en: 'Methuselah lived 969 years—the longest lifespan in Scripture—dying in AM 1656, the exact year of the Flood.' },
    { ref_zh: '創 11:10', ref_en: 'Gen 11:10', vk: 'GEN:11:10',
      zh: '洪水後世代壽命急劇縮短，法勒（239 歲）、拿鶴（148 歲）清楚呈現壽命斷崖。',
      en: 'Post-Flood lifespans decline sharply; Peleg (239) and Nahor (148) illustrate the steep demographic drop.' },
    { ref_zh: '創 10:25', ref_en: 'Gen 10:25', vk: 'GEN:10:25',
      zh: '法勒（פֶּלֶג）在世時「大地分開」，或指語言混亂、民族分散（參創 11:1–9）。',
      en: 'In the days of Peleg (פֶּלֶג) “the earth was divided,” often linked to Babel’s dispersion (cf. Gen 11:1–9).' },
    { ref_zh: '創 25:7', ref_en: 'Gen 25:7', vk: 'GEN:25:7',
      zh: '亞伯蘭（亞伯拉罕）享年 175 歲，開創族長敘事新紀元，壽命已大幅縮短。',
      en: 'Abram (Abraham) lived 175 years, inaugurating the patriarchal covenant era with a much shorter span.' },
    { ref_zh: '創 11:26', ref_en: 'Gen 11:26', vk: 'GEN:11:26',
      zh: '他拉生亞伯蘭時的年齡，學界依創 11:26、12:4 與徒 7:4 計算為 130 歲（非 70 歲）。',
      en: 'Terah’s age at Abram’s birth is calculated at 130 (not 70) by comparing Gen 11:26, 12:4, and Acts 7:4.' }
  ];

  const FLOOD = 1656;
  const MIN_AM = 1;
  const MAX_AM = 2260;
  const RANGE = MAX_AM - MIN_AM;

  function pct(year) {
    return ((year - MIN_AM) / RANGE * 100).toFixed(3) + '%';
  }

  function render(mountEl) {
    if (!mountEl) return;
    const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';

    const ticks = [1, 200, 400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2200].map(t => `
      <div class="pl-tick" style="left:${pct(t)}">
        <span class="pl-tick-line"></span>
        <span class="pl-tick-lbl">AM ${t}</span>
      </div>
    `).join('');

    const sectionRow = (txt) => `
      <div class="pl-divider">
        <span>${txt}</span>
      </div>
    `;

    let rowsHtml = sectionRow(lang === 'zh' ? '洪水前世代 · 創世記 5 章' : 'Pre-Flood Generations · Genesis 5');

    PATRIARCHS.forEach((p, idx) => {
      if (idx === 10) rowsHtml += sectionRow(lang === 'zh' ? '過渡世代 · 橫跨大洪水' : 'Transitional · Crossing the Flood');
      if (idx === 11) rowsHtml += sectionRow(lang === 'zh' ? '洪水後世代 · 創世記 11 章' : 'Post-Flood Generations · Genesis 11');

      const age = p.death - p.birth;
      const isTranslated = p.note === 'translated';
      const crossesFlood = p.birth < FLOOD && p.death > FLOOD;
      const isPostFlood = p.birth >= FLOOD;
      const barColor = isTranslated ? 'var(--c-clue-fg)' : (isPostFlood ? 'var(--gen)' : 'var(--lev)');

      const leftPct = pct(p.birth);
      const widthPct = ((p.death - p.birth) / RANGE * 100).toFixed(3) + '%';
      const labelLeft = ((p.death - MIN_AM) / RANGE * 100 + 0.6).toFixed(3) + '%';

      const postOverlay = (crossesFlood && !isTranslated)
        ? `<div class="pl-bar pl-bar-post" style="left:${pct(FLOOD)};width:${((p.death - FLOOD) / RANGE * 100).toFixed(3)}%;background:var(--gen);"></div>`
        : '';

      const ageText = isTranslated
        ? (lang === 'zh' ? `${age}歲 (被提)` : `${age}y (Taken)`)
        : (lang === 'zh' ? `${age}歲` : `${age}y`);

      rowsHtml += `
        <button type="button" class="pl-row" data-open-vk="${p.vk}" title="${lang === 'zh' ? '點擊開啟此族長經文釋經' : 'Click to open verse exegesis'}">
          <div class="pl-name-cell">
            <span class="pl-gen">${p.gen}</span>
            <span class="pl-name-main">${lang === 'zh' ? p.zh : p.en}</span>
            <span class="pl-name-sub">${lang === 'zh' ? p.en : p.zh}</span>
          </div>
          <div class="pl-track">
            <div class="pl-flood-line" style="left:${pct(FLOOD)}"></div>
            <div class="pl-bar" style="left:${leftPct};width:${widthPct};background:${barColor};"></div>
            ${postOverlay}
            <span class="pl-age-lbl" style="left:${labelLeft}">${ageText}</span>
          </div>
        </button>
      `;
    });

    const notesHtml = NOTES.map(n => `
      <button type="button" class="pl-note-card" data-open-vk="${n.vk}">
        <span class="comm-stat-chip">${lang === 'zh' ? n.ref_zh : n.ref_en}</span>
        <p>${lang === 'zh' ? n.zh : n.en}</p>
      </button>
    `).join('');

    mountEl.innerHTML = `
      <div class="study-page">
        <header class="study-header">
          <div>
            <div class="study-kicker">${lang === 'zh' ? '專題互動研究 · 聖經年代學 (MT)' : 'THEMATIC STUDY · MASORETIC CHRONOLOGY'}</div>
            <h2>${lang === 'zh' ? '創世記始祖壽命世代圖' : 'Genesis Patriarchs Lifespan Timeline'}</h2>
            <p class="study-lead">${lang === 'zh'
              ? '依據馬索拉文本（MT）創世記第 5 章與第 11 章 Anno Mundi（創世紀年）框架繪製。點擊任一族長或下方註釋，即時開啟希伯來原文釋經。'
              : 'Plotted from the Masoretic Text (MT) of Genesis 5 & 11 in Anno Mundi chronology. Click any patriarch row or exegetical note to open its Masoretic interlinear.'}</p>
          </div>
        </header>

        <div class="pl-stats-grid">
          <div class="study-card pl-stat-box">
            <span class="pl-stat-lbl">${lang === 'zh' ? '記錄族長' : 'Patriarchs'}</span>
            <span class="pl-stat-val">21</span>
            <span class="pl-stat-sub">${lang === 'zh' ? '亞當至以實瑪利' : 'Adam to Ishmael'}</span>
          </div>
          <div class="study-card pl-stat-box">
            <span class="pl-stat-lbl">${lang === 'zh' ? '最長壽' : 'Longest Span'}</span>
            <span class="pl-stat-val">969</span>
            <span class="pl-stat-sub">${lang === 'zh' ? '瑪土撒拉 (創 5:27)' : 'Methuselah (Gen 5:27)'}</span>
          </div>
          <div class="study-card pl-stat-box">
            <span class="pl-stat-lbl">${lang === 'zh' ? '大洪水分水嶺' : 'The Flood'}</span>
            <span class="pl-stat-val">AM 1656</span>
            <span class="pl-stat-sub">${lang === 'zh' ? '創世紀年 (Anno Mundi)' : 'Anno Mundi Chronology'}</span>
          </div>
          <div class="study-card pl-stat-box">
            <span class="pl-stat-lbl">${lang === 'zh' ? '洪水後平均' : 'Post-Flood Avg'}</span>
            <span class="pl-stat-val">~370</span>
            <span class="pl-stat-sub">${lang === 'zh' ? '閃至亞伯蘭' : 'Shem to Abram'}</span>
          </div>
          <div class="study-card pl-stat-box">
            <span class="pl-stat-lbl">${lang === 'zh' ? '最短壽命' : 'Shortest Span'}</span>
            <span class="pl-stat-val">137</span>
            <span class="pl-stat-sub">${lang === 'zh' ? '以實瑪利 (創 25:17)' : 'Ishmael (Gen 25:17)'}</span>
          </div>
        </div>

        <div class="study-card pl-chart-card">
          <div class="pl-legend">
            <span><i style="background:var(--lev)"></i>${lang === 'zh' ? '洪水前世代' : 'Pre-Flood'}</span>
            <span><i style="background:var(--gen)"></i>${lang === 'zh' ? '洪水後世代' : 'Post-Flood'}</span>
            <span><i style="background:var(--c-clue-fg)"></i>${lang === 'zh' ? '以諾（被提）' : 'Enoch (Taken)'}</span>
            <span><i style="background:var(--exo)"></i>${lang === 'zh' ? '大洪水 AM 1656' : 'Flood AM 1656'}</span>
          </div>
          <div class="pl-scroll">
            <div class="pl-chart-inner">
              <div class="pl-axis-row">
                <div class="pl-name-cell"></div>
                <div class="pl-axis-track">${ticks}</div>
              </div>
              ${rowsHtml}
            </div>
          </div>
        </div>

        <div class="pl-notes-grid">${notesHtml}</div>
      </div>
    `;

    mountEl.querySelectorAll('[data-open-vk]').forEach(el => {
      el.addEventListener('click', () => {
        if (window.ExegesisDrawer) window.ExegesisDrawer.openForVerse(el.dataset.openVk);
      });
    });
  }

  return { render };
})();
