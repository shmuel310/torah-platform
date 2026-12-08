// ============================================================================
// STUDIO.JS — Unified 4-Pillar Workspace Orchestrator
// Overview · 54-Parashah Commentary · 8-View Atlas · 3 Harmonized Studies
// ============================================================================

window.TorahStudio = (function () {
  const STUDIES_CONFIG = {
    'jewish-calendar': {
      id: 'jewish-calendar',
      src: 'modules/jewish-calendar.html',
      title_zh: '猶太節期與農業循環',
      title_en: 'Jewish Calendar & Agricultural Cycle',
      desc_zh: '互動節期輪盤，對照猶太曆、以色列農耕季節與摩西五經節期律法。',
      desc_en: 'Interactive festival wheel mapping the Hebrew calendar, Israelite agricultural seasons, and Torah moedim.',
      keywords: 'calendar festival moedim passover sukkot shavuot yom kippur 節期 農業 曆法 逾越節 住棚節',
      bridges: [
        { label_zh: '利 23:4 節期總綱', label_en: 'Lev 23:4 Appointed Times', vk: 'LEV:23:4' },
        { label_zh: '民 28:2 節期獻祭', label_en: 'Num 28:2 Festival Offerings', vk: 'NUM:28:2' },
        { label_zh: '申 16:1 三大朝聖節', label_en: 'Deu 16:1 Pilgrimage Feasts', vk: 'DEU:16:1' }
      ]
    },
    'patriarchs-lifespan': {
      id: 'patriarchs-lifespan',
      src: 'modules/patriarchs-lifespan.html',
      title_zh: '創世記始祖壽命世代圖',
      title_en: 'Genesis Patriarchs Lifespan',
      desc_zh: '從亞當到約瑟 23 代始祖壽命重疊時間軸，對照洪水與巴別塔年代。',
      desc_en: 'Overlapping lifespan timeline from Adam to Joseph, showing Flood and Babel intersections.',
      keywords: 'patriarchs lifespan genealogy adam noah methuselah abraham 始祖 壽命 世代 家譜 亞當 挪亞 瑪土撒拉',
      bridges: [
        { label_zh: '創 5:1 亞當家譜', label_en: 'Gen 5:1 Adam Genealogy', vk: 'GEN:5:1' },
        { label_zh: '創 11:10 閃的後代', label_en: 'Gen 11:10 Shem to Abram', vk: 'GEN:11:10' }
      ]
    },
    'genesis-family': {
      id: 'genesis-family',
      src: 'modules/genesis-family.html',
      title_zh: '創世記家族動力學剖析',
      title_en: 'Genesis Family Dynamics System',
      desc_zh: '剖析亞伯拉罕、以撒、雅各到約瑟四代的家族三角關係、創傷傳遞與和解路徑。',
      desc_en: 'Systemic family-dynamics analysis across Abraham, Isaac, Jacob, and Joseph: triangles, trauma, and reconciliation.',
      keywords: 'family dynamics trauma genealogy abraham isaac jacob joseph 家族 動力 創傷 亞伯拉罕 以撒 雅各 約瑟',
      bridges: [
        { label_zh: '創 12:1 亞伯蘭蒙召', label_en: 'Gen 12:1 Call of Abram', vk: 'GEN:12:1' },
        { label_zh: '創 25:23 雙子神諭', label_en: 'Gen 25:23 Twin Oracle', vk: 'GEN:25:23' },
        { label_zh: '創 37:3 彩衣與偏愛', label_en: 'Gen 37:3 Joseph Coat', vk: 'GEN:37:3' }
      ]
    }
  };

  const BOOK_CANON = [
    { key: 'Gen', abbr: '創', he: 'בְּרֵאשִׁית', en: 'Genesis',     zh: '創世記',   firstPid: 1,  parashot: 12, color: 'var(--gen)' },
    { key: 'Exo', abbr: '出', he: 'שְׁמוֹת',    en: 'Exodus',      zh: '出埃及記', firstPid: 13, parashot: 11, color: 'var(--exo)' },
    { key: 'Lev', abbr: '利', he: 'וַיִּקְרָא',  en: 'Leviticus',   zh: '利未記',   firstPid: 24, parashot: 10, color: 'var(--lev)' },
    { key: 'Num', abbr: '民', he: 'בְּמִדְבַּר', en: 'Numbers',     zh: '民數記',   firstPid: 34, parashot: 10, color: 'var(--num)' },
    { key: 'Deu', abbr: '申', he: 'דְּבָרִים',  en: 'Deuteronomy', zh: '申命記',   firstPid: 44, parashot: 11, color: 'var(--deu)' }
  ];

  const ATLAS_TILES = [
    { view: 'cmd-timeline',  zh: '613 誡命檢索', en: '613 Mitzvot',       desc_zh: '按 14 法典、五卷書或積極/消極檢索全部誡命', desc_en: 'Browse all 613 Mitzvot by book, category, or polarity', icon: 'list' },
    { view: 'nar-timeline',  zh: '146 歷史敘事', en: '146 Narratives',    desc_zh: '從創世到摩西之死的救贖歷史關鍵事件',        desc_en: 'Key Pentateuch narrative milestones from Creation to Moab', icon: 'book' },
    { view: 'map',           zh: '救贖旅程地圖', en: 'Journey Map',       desc_zh: '從吾珥、迦南到西奈與曠野四十載互動地圖',    desc_en: 'Interactive Fertile Crescent, Exodus & Wilderness map', icon: 'map' },
    { view: 'radial',        zh: '妥拉之輪',     en: 'Torah Wheel',       desc_zh: '613 誡命極坐標環形輪盤與即時經文檢視',        desc_en: 'Circular polar explorer for all 613 commandments', icon: 'compass' },
    { view: 'category-grid', zh: '14×5 類別矩陣', en: 'Category Matrix',   desc_zh: '14 大法典主題與摩西五卷書的氣泡密度圖',      desc_en: '14 legal books × 5 Torah books bubble density grid', icon: 'grid' },
    { view: 'matrix',        zh: '五書對照矩陣', en: 'Five Books Matrix', desc_zh: '並排比對每條誡命在五卷書中的分佈與重述',      desc_en: 'Compact side-by-side matrix of commandments across 5 books', icon: 'table' },
    { view: 'reading',       zh: '54 週讀經計劃', en: '54-Week Plan',      desc_zh: '猶太傳統每週妥拉伴讀進度追蹤與列印卡',        desc_en: 'Annual Parashat HaShavua cycle with progress & print view', icon: 'check' },
    { view: 'stats',         zh: '統計分析',     en: 'Statistics',        desc_zh: '卷書分佈、積極/消極比例與法典統計視覺化',     desc_en: 'Book distributions, polarity ratios, and pattern charts', icon: 'chart' }
  ];

  const SVG_ICONS = {
    list:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>',
    book:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    map:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>',
    compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    grid:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
    table:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>',
    check:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    chart:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    calendar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    clock:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    network: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/><line x1="10.5" y1="7.5" x2="6.5" y2="16.5"/><line x1="13.5" y1="7.5" x2="17.5" y2="16.5"/></svg>'
  };

  let crossIndex = null;
  let searchIndex = null;
  let activeMode = 'overview';
  let activeParashahId = 1;
  let activeStudyId = 'jewish-calendar';
  let activeBookFilter = 'ALL';
  let sidebarQuery = '';
  let currentTheme = localStorage.getItem('torah-theme') || 'light';
  let readScale = Number(localStorage.getItem('torah-read-scale') || '1');

  function getCompleted() {
    try {
      return JSON.parse(localStorage.getItem('torah_parashot_completed') || '[]');
    } catch (e) {
      return [];
    }
  }

  function getCurrentShabbatParashah() {
    if (!crossIndex || !crossIndex.parashahMeta) return null;
    const today = new Date().toISOString().slice(0, 10);
    return crossIndex.parashahMeta.find(p => p.shabbatDate && p.shabbatDate >= today) || crossIndex.parashahMeta[0];
  }

  function applyTheme(theme) {
    currentTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    try { localStorage.setItem('torah-theme', currentTheme); } catch (e) {}
    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
      btn.setAttribute('aria-pressed', currentTheme === 'dark' ? 'true' : 'false');
      const sun = btn.querySelector('.icon-sun');
      const moon = btn.querySelector('.icon-moon');
      if (sun && moon) {
        sun.style.display = currentTheme === 'dark' ? 'block' : 'none';
        moon.style.display = currentTheme === 'dark' ? 'none' : 'block';
      }
    }
    syncStudyIframeState();
  }

  function applyReadScale(scale) {
    readScale = Math.min(1.25, Math.max(0.9, Number(scale) || 1));
    document.documentElement.style.setProperty('--read-scale', String(readScale));
    try { localStorage.setItem('torah-read-scale', String(readScale)); } catch (e) {}
    document.querySelectorAll('.scale-btn').forEach(b => {
      b.classList.toggle('active', Math.abs(Number(b.dataset.scale) - readScale) < 0.02);
    });
  }

  function syncStudyIframeState() {
    const frame = document.getElementById('studyFrame');
    if (frame && frame.contentWindow) {
      try {
        frame.contentWindow.postMessage({
          type: 'STUDIO_SYNC_STATE',
          lang: typeof I18N !== 'undefined' ? I18N.get() : 'zh',
          theme: currentTheme
        }, '*');
      } catch (e) {}
    }
  }

  function syncProgressUI() {
    const done = getCompleted();
    const pill = document.getElementById('studioProgressPill');
    if (pill) {
      const txt = pill.querySelector('.progress-text');
      if (txt) txt.textContent = `${done.length}/54`;
      else pill.textContent = `${done.length}/54`;
    }
    renderParashahSidebar();
    renderOverview();
    if (typeof window.renderReadingPlan === 'function') {
      try { window.renderReadingPlan(); } catch (e) {}
    }
  }

  // ── Render Overview Command Center ──
  function renderOverview() {
    const mount = document.getElementById('overviewMount');
    if (!mount || !crossIndex) return;
    const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
    const done = getCompleted();
    const shabbat = getCurrentShabbatParashah();
    const totals = crossIndex.totals || { parashot: 54, verses: 5849, words: 77015, commandments: 613, narratives: 146 };

    const booksHtml = BOOK_CANON.map(b => {
      const cmdCount = typeof COMMANDMENTS !== 'undefined'
        ? COMMANDMENTS.filter(c => c.books && c.books[b.key]).length
        : 0;
      return `
        <div class="ov-book-card" style="--bcolor:${b.color};">
          <div class="ov-book-top">
            <span class="ov-book-abbr">${lang === 'zh' ? b.abbr : b.key}</span>
            <span class="ov-book-he" dir="rtl" lang="he">${b.he}</span>
          </div>
          <div>
            <h3 class="ov-book-name">${lang === 'zh' ? b.zh : b.en}</h3>
            <div class="ov-book-sub">${b.parashot} ${lang === 'zh' ? '篇妥拉' : 'Parashot'} · ${cmdCount} ${lang === 'zh' ? '誡命' : 'Mitzvot'}</div>
          </div>
          <div class="ov-book-links">
            <button type="button" class="ov-book-link" data-book-comm="${b.firstPid}">${lang === 'zh' ? '釋經' : 'Commentary'}</button>
            <button type="button" class="ov-book-link" data-book-atlas="${b.key}">${lang === 'zh' ? '誡命' : 'Mitzvot'}</button>
          </div>
        </div>
      `;
    }).join('');

    const atlasHtml = ATLAS_TILES.map(tile => `
      <button type="button" class="ov-tile" data-open-atlas="${tile.view}">
        <span class="ov-tile-icon">${SVG_ICONS[tile.icon]}</span>
        <h3 class="ov-tile-title">${lang === 'zh' ? tile.zh : tile.en}</h3>
        <p class="ov-tile-desc">${lang === 'zh' ? tile.desc_zh : tile.desc_en}</p>
      </button>
    `).join('');

    const studyIcons = { 'jewish-calendar': 'calendar', 'patriarchs-lifespan': 'clock', 'genesis-family': 'network' };
    const studiesHtml = Object.values(STUDIES_CONFIG).map(st => `
      <button type="button" class="ov-tile" data-open-study="${st.id}">
        <span class="ov-tile-icon">${SVG_ICONS[studyIcons[st.id]]}</span>
        <h3 class="ov-tile-title">${lang === 'zh' ? st.title_zh : st.title_en}</h3>
        <p class="ov-tile-desc">${lang === 'zh' ? st.desc_zh : st.desc_en}</p>
      </button>
    `).join('');

    mount.innerHTML = `
      <div class="ov-container">
        <section class="ov-hero">
          <div class="ov-hero-main">
            <div>
              <div class="ov-kicker">${lang === 'zh' ? '統一妥拉研讀平台 · 宏觀與微觀互聯' : 'UNIFIED TORAH STUDIO · MACRO & MICRO EXEGESIS'}</div>
              <h1>${lang === 'zh' ? '摩西五經：54 篇希伯來逐字釋經與 613 誡命圖譜' : 'The Five Books of Moses: 54-Parashah Interlinear & 613 Mitzvot Atlas'}</h1>
              <p class="ov-hero-desc">${lang === 'zh'
                ? '整合 54 篇馬所拉希伯來逐字文法釋經、和合本與 JPS 平行經文、邁蒙尼德 613 條誡命、146 個歷史敘事、新月沃土地圖與三大互動專題——全部內容雙向互聯，一鍵切換。'
                : 'Unifying all 54 Masoretic Hebrew interlinear commentaries (JPS + CUV), Maimonides’ 613 Mitzvot, 146 narrative milestones, Fertile Crescent Journey Map, and 3 interactive study modules in one cross-linked workspace.'}</p>
            </div>
            <div class="ov-hero-stats">
              <div class="ov-stat"><span class="ov-stat-num">${totals.parashot}</span><span class="ov-stat-lbl">${lang === 'zh' ? '週妥拉釋經' : 'Parashot'}</span></div>
              <div class="ov-stat"><span class="ov-stat-num">${totals.verses.toLocaleString()}</span><span class="ov-stat-lbl">${lang === 'zh' ? '節逐字經文' : 'Verses'}</span></div>
              <div class="ov-stat"><span class="ov-stat-num">${totals.words.toLocaleString()}</span><span class="ov-stat-lbl">${lang === 'zh' ? '希伯來字詞解析' : 'Hebrew Words'}</span></div>
              <div class="ov-stat"><span class="ov-stat-num">${done.length}/54</span><span class="ov-stat-lbl">${lang === 'zh' ? '個人伴讀進度' : 'Study Progress'}</span></div>
            </div>
          </div>

          ${shabbat ? `
          <div class="ov-shabbat-card">
            <div>
              <div class="ov-shabbat-top">
                <span class="ov-shabbat-badge">${lang === 'zh' ? '本週妥拉伴讀' : 'This Week’s Parashah'}</span>
                <span class="ov-shabbat-date">Shabbat ${shabbat.shabbatDate || ''}</span>
              </div>
              <h2 class="ov-shabbat-title" style="margin-top:12px;">
                <span>#${shabbat.id} ${lang === 'zh' ? shabbat.name_zh : shabbat.name_en}</span>
                <span class="ov-shabbat-he" dir="rtl" lang="he">${shabbat.name_he}</span>
              </h2>
              <p class="ov-shabbat-meta">${lang === 'zh' ? shabbat.range_zh : `${shabbat.name_zh} · ${shabbat.range}`} · ${shabbat.verses} ${lang === 'zh' ? '節' : 'verses'} · ${shabbat.mitzvahCount} ${lang === 'zh' ? '條誡命' : 'Mitzvot'}</p>
            </div>
            <div class="ov-shabbat-actions">
              <button type="button" class="btn-primary" id="ovOpenShabbatBtn">${lang === 'zh' ? '進入本週逐字釋經 →' : 'Read Interlinear Commentary →'}</button>
              <button type="button" class="btn-secondary" id="ovOpenSearchBtn">${lang === 'zh' ? '全站檢索 ⌘K' : 'Global Search ⌘K'}</button>
            </div>
          </div>
          ` : ''}
        </section>

        <section class="ov-section">
          <div class="ov-section-head">
            <h2>${lang === 'zh' ? '摩西五經卷書總覽' : 'Five Books of the Torah'}</h2>
            <p>${lang === 'zh' ? '任選一卷書，直接進入釋經或篩選該卷誡命' : 'Jump directly into any book’s commentary or Mitzvot'}</p>
          </div>
          <div class="ov-books-grid">${booksHtml}</div>
        </section>

        <section class="ov-section">
          <div class="ov-section-head">
            <h2>${lang === 'zh' ? '宏觀圖譜與 613 誡命視角' : 'Macro Atlas & 613 Mitzvot Views'}</h2>
            <p>${lang === 'zh' ? '8 種系統化視角，點擊任何條目即時開啟希伯來原文釋經抽屜' : '8 systemic views — click any item to open its Masoretic exegesis drawer'}</p>
          </div>
          <div class="ov-bento-grid">${atlasHtml}</div>
        </section>

        <section class="ov-section">
          <div class="ov-section-head">
            <h2>${lang === 'zh' ? '專題互動研究模組' : 'Interactive Thematic Studies'}</h2>
            <p>${lang === 'zh' ? '深入節期曆法、始祖世代與創世記家族系統，附直達經文釋經橋樑' : 'Deep-dive visual studies bridged directly to Torah verse exegesis'}</p>
          </div>
          <div class="ov-studies-grid">${studiesHtml}</div>
        </section>
      </div>
    `;

    const shabbatBtn = document.getElementById('ovOpenShabbatBtn');
    if (shabbatBtn && shabbat) {
      shabbatBtn.addEventListener('click', () => openCommentary(shabbat.id));
    }
    const searchBtn = document.getElementById('ovOpenSearchBtn');
    if (searchBtn) {
      searchBtn.addEventListener('click', () => { if (openSearchFn) openSearchFn(); });
    }
    mount.querySelectorAll('[data-book-comm]').forEach(btn => {
      btn.addEventListener('click', () => openCommentary(Number(btn.dataset.bookComm)));
    });
    mount.querySelectorAll('[data-book-atlas]').forEach(btn => {
      btn.addEventListener('click', () => {
        const bk = btn.dataset.bookAtlas;
        setMode('explorer', { view: 'cmd-timeline' });
        const fbtn = document.querySelector(`#cmdBookFilters .fbtn[data-f="${bk}"]`);
        if (fbtn) fbtn.click();
      });
    });
    mount.querySelectorAll('[data-open-atlas]').forEach(btn => {
      btn.addEventListener('click', () => setMode('explorer', { view: btn.dataset.openAtlas }));
    });
    mount.querySelectorAll('[data-open-study]').forEach(btn => {
      btn.addEventListener('click', () => openStudy(btn.dataset.openStudy));
    });
  }

  // ── Parashah Sidebar & Mobile Picker ──
  function renderParashahSidebar() {
    const listEl = document.getElementById('parashahListScroll');
    if (!listEl || !crossIndex) return;
    const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
    const done = getCompleted();
    const q = (sidebarQuery || '').trim().toLowerCase();

    const filtered = crossIndex.parashahMeta.filter(p => {
      if (activeBookFilter !== 'ALL' && p.book !== activeBookFilter) return false;
      if (!q) return true;
      return (
        String(p.id) === q ||
        (p.name_en && p.name_en.toLowerCase().includes(q)) ||
        (p.name_zh && p.name_zh.toLowerCase().includes(q)) ||
        (p.name_he && p.name_he.includes(sidebarQuery.trim())) ||
        (p.range && p.range.toLowerCase().includes(q))
      );
    });

    listEl.innerHTML = filtered.map(p => `
      <button type="button" class="pnav-item ${p.id === activeParashahId ? 'active' : ''}" data-pid="${p.id}">
        <span class="pnav-num">${String(p.id).padStart(2, '0')}</span>
        <span class="pnav-info">
          <div class="pnav-name">${lang === 'zh' ? p.name_zh : p.name_en}</div>
          <div class="pnav-sub"><span>${lang === 'zh' ? p.range_zh : `${p.book} ${p.range}`}</span></div>
        </span>
        <span class="pnav-he" dir="rtl" lang="he">${p.name_he}</span>
        ${done.includes(p.id) ? '<span class="pnav-done-dot" title="Completed"></span>' : ''}
      </button>
    `).join('');

    listEl.querySelectorAll('.pnav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        closeMobileParashahPicker();
        openCommentary(Number(btn.dataset.pid));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  function openMobileParashahPicker() {
    const sb = document.getElementById('parashahSidebar');
    const bd = document.getElementById('psideBackdrop');
    if (sb) sb.classList.add('open');
    if (bd) bd.classList.add('open');
  }

  function closeMobileParashahPicker() {
    const sb = document.getElementById('parashahSidebar');
    const bd = document.getElementById('psideBackdrop');
    if (sb) sb.classList.remove('open');
    if (bd) bd.classList.remove('open');
  }

  // ── Study Bridges & Iframe ──
  function renderStudyBridges(studyId) {
    const cfg = STUDIES_CONFIG[studyId];
    const group = document.getElementById('studyBridgeGroup');
    if (!group || !cfg) return;
    const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
    const label = lang === 'zh' ? '釋經對照:' : 'Exegesis:';
    group.innerHTML = `<span class="study-bridge-label">${label}</span>` + cfg.bridges.map(b =>
      `<button class="study-bridge-chip" data-vk="${b.vk}" type="button">${lang === 'zh' ? b.label_zh : b.label_en}</button>`
    ).join('');
    group.querySelectorAll('.study-bridge-chip').forEach(btn => {
      btn.addEventListener('click', () => ExegesisDrawer.openForVerse(btn.dataset.vk));
    });
  }

  function loadStudyModule(studyId) {
    const cfg = STUDIES_CONFIG[studyId] || STUDIES_CONFIG['jewish-calendar'];
    activeStudyId = cfg.id;
    document.querySelectorAll('.study-tab-btn').forEach(btn => {
      const isAct = btn.dataset.study === activeStudyId;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
    const mount = document.getElementById('studyMount');
    if (mount) {
      if (activeStudyId === 'jewish-calendar' && window.StudyJewishCalendar) {
        window.StudyJewishCalendar.render(mount);
      } else if (activeStudyId === 'patriarchs-lifespan' && window.StudyPatriarchsLifespan) {
        window.StudyPatriarchsLifespan.render(mount);
      } else if (activeStudyId === 'genesis-family' && window.StudyGenesisFamily) {
        window.StudyGenesisFamily.render(mount);
      }
    }
    renderStudyBridges(activeStudyId);
  }

  // ── Mode Orchestration ──
  function setMode(mode, opts = {}) {
    if (mode === 'commentary') activeMode = 'commentary';
    else if (mode === 'explorer') activeMode = 'explorer';
    else if (mode === 'studies') activeMode = 'studies';
    else activeMode = 'overview';

    document.body.setAttribute('data-mode', activeMode);
    document.querySelectorAll('.mode-btn, .mob-nav-btn').forEach(btn => {
      const isAct = btn.dataset.mode === activeMode;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-current', isAct ? 'page' : 'false');
    });

    if (activeMode === 'commentary') {
      const pid = opts.pid || activeParashahId || 1;
      activeParashahId = pid;
      renderParashahSidebar();
      CommentaryReader.render(pid, opts.verseKey || null);
      if (!opts.skipHash) {
        const hash = opts.verseKey ? `#/commentary/${pid}#${opts.verseKey}` : `#/commentary/${pid}`;
        if (window.location.hash !== hash) history.pushState(null, '', hash);
      }
    } else if (activeMode === 'studies') {
      const sid = opts.studyId || activeStudyId || 'jewish-calendar';
      loadStudyModule(sid);
      if (!opts.skipHash) {
        const hash = `#/studies/${sid}`;
        if (window.location.hash !== hash) history.pushState(null, '', hash);
      }
    } else if (activeMode === 'explorer') {
      const targetView = opts.view || null;
      if (targetView && typeof window.showView === 'function') {
        window.showView(targetView, { skipHash: true });
      }
      if (!opts.skipHash) {
        const activeView = document.querySelector('#explorerWorkspace .view.active');
        const vname = targetView || (activeView ? activeView.id.replace('view-', '') : 'cmd-timeline');
        const hash = `#/explorer/${vname}`;
        if (window.location.hash !== hash) history.pushState(null, '', hash);
      }
    } else {
      renderOverview();
      if (!opts.skipHash) {
        if (window.location.hash !== '#/overview') history.pushState(null, '', '#/overview');
      }
    }
  }

  function openCommentary(pid, verseKey = null) {
    setMode('commentary', { pid: Number(pid), verseKey });
  }

  function openStudy(studyId) {
    setMode('studies', { studyId });
  }

  function jumpToCurrentShabbat() {
    const target = getCurrentShabbatParashah();
    if (target) openCommentary(target.id);
  }

  // ── Cmd+K Keyboard-Navigable Global Search Modal ──
  let openSearchFn = null;
  let closeSearchFn = null;

  function initSearchModal() {
    const backdrop = document.getElementById('searchBackdrop');
    const input = document.getElementById('globalSearchInput');
    const resultsEl = document.getElementById('globalSearchResults');
    const trigger = document.getElementById('searchTriggerBtn');
    let currentRows = [];
    let selectedIdx = 0;

    function openSearch() {
      backdrop.classList.add('open');
      input.value = '';
      selectedIdx = 0;
      renderSearchResults('');
      setTimeout(() => input.focus(), 30);
    }

    function closeSearch() {
      backdrop.classList.remove('open');
    }

    function updateSelectedVisual() {
      resultsEl.querySelectorAll('.search-item').forEach((el, idx) => {
        const isSel = idx === selectedIdx;
        el.classList.toggle('selected', isSel);
        if (isSel) el.scrollIntoView({ block: 'nearest' });
      });
    }

    openSearchFn = openSearch;
    closeSearchFn = closeSearch;

    async function renderSearchResults(q) {
      if (!searchIndex) searchIndex = await TorahData.loadSearchIndex();
      const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
      const query = (q || '').trim().toLowerCase();
      const rows = [];

      const directVk = TorahData.parseQuickVerseQuery(q);
      if (directVk && crossIndex && crossIndex.verseToParashah[directVk]) {
        const pid = crossIndex.verseToParashah[directVk];
        const pm = crossIndex.parashahMeta[pid - 1];
        rows.push({
          badge: 'verse',
          badgeText: 'VERSE',
          title: `${directVk} · ${lang === 'zh' ? pm.name_zh : pm.name_en}`,
          action: () => { closeSearch(); openCommentary(pid, directVk); }
        });
      }

      Object.values(STUDIES_CONFIG).forEach(st => {
        const hay = `${st.title_en} ${st.title_zh} ${st.keywords}`.toLowerCase();
        if (!query || hay.includes(query)) {
          rows.push({
            badge: 'study',
            badgeText: 'STUDY',
            title: lang === 'zh' ? `${st.title_zh} · ${st.title_en}` : `${st.title_en} · ${st.title_zh}`,
            action: () => { closeSearch(); openStudy(st.id); }
          });
        }
      });

      const matches = query
        ? searchIndex.filter(item =>
            (item.en && item.en.toLowerCase().includes(query)) ||
            (item.zh && item.zh.toLowerCase().includes(query)) ||
            (item.he && item.he.includes(q.trim()))
          ).slice(0, 24)
        : searchIndex.filter(item => item.t === 'parashah').slice(0, 10);

      for (const m of matches) {
        if (m.t === 'parashah') {
          rows.push({
            badge: 'parashah',
            badgeText: `P${String(m.id).padStart(2, '0')}`,
            title: lang === 'zh' ? `${m.zh} · ${m.en}` : `${m.en} · ${m.zh}`,
            action: () => { closeSearch(); openCommentary(m.id); }
          });
        } else if (m.t === 'cmd') {
          rows.push({
            badge: 'cmd',
            badgeText: `${m.pol}#${m.id}`,
            title: lang === 'zh' ? m.zh : m.en,
            action: () => { closeSearch(); ExegesisDrawer.openForCommandment(m.id); }
          });
        } else if (m.t === 'nar') {
          rows.push({
            badge: 'nar',
            badgeText: m.id,
            title: lang === 'zh' ? `${m.zh} (${m.en})` : `${m.en} (${m.zh})`,
            action: () => { closeSearch(); ExegesisDrawer.openForNarrative(m.id); }
          });
        }
      }

      currentRows = rows;
      selectedIdx = 0;

      resultsEl.innerHTML = rows.length
        ? rows.map((r, i) => `
            <button type="button" class="search-item ${i === 0 ? 'selected' : ''}" data-idx="${i}">
              <span class="search-item-title">${r.title}</span>
              <span class="search-badge ${r.badge}">${r.badgeText}</span>
            </button>
          `).join('')
        : `<div style="padding:24px;text-align:center;color:var(--muted);font-size:14px;">${lang === 'zh' ? '找不到符合的經文、妥拉篇、誡命、敘事或專題。' : 'No matching Study, Parashah, Mitzvah, Narrative, or Verse.'}</div>`;

      resultsEl.querySelectorAll('.search-item').forEach(el => {
        el.addEventListener('click', () => currentRows[Number(el.dataset.idx)].action());
      });
    }

    if (trigger) trigger.addEventListener('click', openSearch);
    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeSearch();
      });
    }
    if (input) {
      input.addEventListener('input', (e) => renderSearchResults(e.target.value));
      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' && currentRows.length) {
          e.preventDefault();
          selectedIdx = (selectedIdx + 1) % currentRows.length;
          updateSelectedVisual();
        } else if (e.key === 'ArrowUp' && currentRows.length) {
          e.preventDefault();
          selectedIdx = (selectedIdx - 1 + currentRows.length) % currentRows.length;
          updateSelectedVisual();
        } else if (e.key === 'Enter' && !e.isComposing && currentRows[selectedIdx]) {
          e.preventDefault();
          currentRows[selectedIdx].action();
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
      } else if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        e.preventDefault();
        openSearch();
      } else if (e.key === 'Escape' && backdrop.classList.contains('open')) {
        closeSearch();
      }
    });
  }

  // ── Hash Router (supports browser Back/Forward cleanly) ──
  function handleRoute() {
    const hash = window.location.hash || '';
    const commMatch = hash.match(/^#\/commentary\/(\d+)(?:#([A-Z]{3}:\d+:\d+))?/);
    if (commMatch) {
      setMode('commentary', { pid: Number(commMatch[1]), verseKey: commMatch[2] || null, skipHash: true });
      return;
    }
    const studyMatch = hash.match(/^#\/studies\/([a-z-]+)/);
    if (studyMatch && STUDIES_CONFIG[studyMatch[1]]) {
      setMode('studies', { studyId: studyMatch[1], skipHash: true });
      return;
    }
    const expMatch = hash.match(/^#\/explorer\/([a-z-]+)/);
    if (expMatch) {
      setMode('explorer', { view: expMatch[1], skipHash: true });
      return;
    }
    setMode('overview', { skipHash: true });
  }

  async function init() {
    applyTheme(currentTheme);
    applyReadScale(readScale);
    InterlinearUI.initTooltip();
    ExegesisDrawer.init();
    crossIndex = await TorahData.loadCrossIndex();

    // Wire Primary Mode Switchers (Desktop Top Bar + Mobile Bottom Nav)
    document.querySelectorAll('.mode-btn, .mob-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        setMode(btn.dataset.mode);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    // Wire Theme Toggle
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => applyTheme(currentTheme === 'dark' ? 'light' : 'dark'));
    }

    // Wire Reading Settings Popover
    const setBtn = document.getElementById('readingSettingsBtn');
    const setPop = document.getElementById('readingSettingsPopover');
    if (setBtn && setPop) {
      setBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = setPop.classList.toggle('open');
        setBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
      document.addEventListener('click', (e) => {
        if (!setPop.contains(e.target) && !setBtn.contains(e.target)) {
          setPop.classList.remove('open');
          setBtn.setAttribute('aria-expanded', 'false');
        }
      });

      const cuvCb = document.getElementById('toggleCuvCheckbox');
      if (cuvCb) {
        cuvCb.addEventListener('change', () => {
          document.body.classList.toggle('hide-cuv', !cuvCb.checked);
        });
      }

      setPop.querySelectorAll('input[data-cls]').forEach(cb => {
        cb.addEventListener('change', () => {
          document.body.classList.toggle(`hide-${cb.dataset.cls}`, !cb.checked);
        });
      });

      setPop.querySelectorAll('.scale-btn').forEach(btn => {
        btn.addEventListener('click', () => applyReadScale(btn.dataset.scale));
      });
    }

    // Wire Study Sub-Tabs & Iframe Load Sync
    document.querySelectorAll('.study-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => openStudy(btn.dataset.study));
    });
    const studyFrame = document.getElementById('studyFrame');
    if (studyFrame) {
      studyFrame.addEventListener('load', syncStudyIframeState);
    }

    // Wire Parashah Sidebar Book Pills & Search
    document.querySelectorAll('.book-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        activeBookFilter = pill.dataset.book;
        document.querySelectorAll('.book-pill').forEach(p => p.classList.toggle('active', p === pill));
        renderParashahSidebar();
      });
    });

    const psideSearch = document.getElementById('parashahSidebarSearch');
    if (psideSearch) {
      psideSearch.addEventListener('input', (e) => {
        sidebarQuery = e.target.value;
        renderParashahSidebar();
      });
    }

    // Mobile Parashah Picker Controls
    const mobPickerBtn = document.getElementById('mobParashahPickerBtn');
    const psideClose = document.getElementById('psideCloseBtn');
    const psideBackdrop = document.getElementById('psideBackdrop');
    if (mobPickerBtn) mobPickerBtn.addEventListener('click', openMobileParashahPicker);
    if (psideClose) psideClose.addEventListener('click', closeMobileParashahPicker);
    if (psideBackdrop) psideBackdrop.addEventListener('click', closeMobileParashahPicker);

    const mobPrev = document.getElementById('mobParashahPrev');
    const mobNext = document.getElementById('mobParashahNext');
    if (mobPrev) mobPrev.addEventListener('click', () => { if (activeParashahId > 1) openCommentary(activeParashahId - 1); });
    if (mobNext) mobNext.addEventListener('click', () => { if (activeParashahId < 54) openCommentary(activeParashahId + 1); });

    // Wire Shabbat Quick Jump
    const shabbatBtn = document.getElementById('shabbatJumpBtn');
    if (shabbatBtn) shabbatBtn.addEventListener('click', () => {
      closeMobileParashahPicker();
      jumpToCurrentShabbat();
    });

    // Wire Progress Pill -> Jump to 54-Week Study Plan
    const progPill = document.getElementById('studioProgressPill');
    if (progPill) {
      progPill.addEventListener('click', () => setMode('explorer', { view: 'reading' }));
    }

    // Listen to I18N language changes across the entire platform
    if (typeof I18N !== 'undefined' && I18N.onChange) {
      I18N.onChange(() => {
        renderOverview();
        renderParashahSidebar();
        renderStudyBridges(activeStudyId);
        if (activeMode === 'commentary') {
          const scrollY = window.scrollY;
          CommentaryReader.render(activeParashahId).then(() => {
            window.scrollTo({ top: scrollY, behavior: 'instant' });
          });
        } else if (activeMode === 'studies') {
          loadStudyModule(activeStudyId);
        }
      });
    }

    // Listen to postMessage events from integrated study iframes
    window.addEventListener('message', (e) => {
      if (!e.data || !e.data.type) return;
      if (e.data.type === 'STUDIO_OPEN_SEARCH' && openSearchFn) openSearchFn();
      if (e.data.type === 'STUDIO_ESCAPE') {
        if (closeSearchFn) closeSearchFn();
        ExegesisDrawer.close();
      }
      if (e.data.type === 'OPEN_VERSE_DRAWER' && e.data.vk) {
        ExegesisDrawer.openForVerse(e.data.vk);
      }
      if (e.data.type === 'OPEN_COMMENTARY' && e.data.pid) {
        openCommentary(e.data.pid, e.data.vk || null);
      }
      if (e.data.type === 'STUDIO_REQUEST_STATE') {
        syncStudyIframeState();
      }
    });

    renderOverview();
    renderParashahSidebar();
    syncProgressUI();
    initSearchModal();

    window.addEventListener('hashchange', handleRoute);
    window.addEventListener('popstate', handleRoute);
    handleRoute();
  }

  document.addEventListener('DOMContentLoaded', init);

  return { setMode, openCommentary, openStudy, syncProgressUI, applyTheme };
})();
