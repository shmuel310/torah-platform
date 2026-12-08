// ============================================================================
// STUDIO.JS — Dual/Tri-Mode Workspace Orchestrator, Parashah Dock, Studies, Search & Router
// ============================================================================

window.TorahStudio = (function () {
  const STUDIES_CONFIG = {
    'jewish-calendar': {
      id: 'jewish-calendar',
      src: 'modules/jewish-calendar.html',
      title_zh: '猶太節期與農業循環',
      title_en: 'Jewish Calendar & Agricultural Cycle',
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
      keywords: 'family dynamics trauma genealogy abraham isaac jacob joseph 家族 動力 創傷 亞伯拉罕 以撒 雅各 約瑟',
      bridges: [
        { label_zh: '創 12:1 亞伯蘭蒙召', label_en: 'Gen 12:1 Call of Abram', vk: 'GEN:12:1' },
        { label_zh: '創 25:23 雙子神諭', label_en: 'Gen 25:23 Twin Oracle', vk: 'GEN:25:23' },
        { label_zh: '創 37:3 彩衣與偏愛', label_en: 'Gen 37:3 Joseph Coat', vk: 'GEN:37:3' }
      ]
    }
  };

  let crossIndex = null;
  let searchIndex = null;
  let activeMode = 'explorer';
  let activeParashahId = 1;
  let activeStudyId = 'jewish-calendar';
  let activeBookFilter = 'ALL';
  let showCuv = true;

  function getCompleted() {
    try {
      return JSON.parse(localStorage.getItem('torah_parashot_completed') || '[]');
    } catch (e) {
      return [];
    }
  }

  function syncProgressUI() {
    const done = getCompleted();
    const pill = document.getElementById('studioProgressPill');
    if (pill) pill.textContent = `${done.length}/54`;
    document.querySelectorAll('.dock-item').forEach(el => {
      const pid = Number(el.dataset.pid);
      let dot = el.querySelector('.dock-done-dot');
      if (done.includes(pid)) {
        if (!dot) {
          dot = document.createElement('span');
          dot.className = 'dock-done-dot';
          el.appendChild(dot);
        }
      } else if (dot) {
        dot.remove();
      }
    });
    if (typeof window.renderReadingPlan === 'function') {
      try { window.renderReadingPlan(); } catch (e) {}
    }
  }

  function renderStudyBridges(studyId) {
    const cfg = STUDIES_CONFIG[studyId];
    const group = document.getElementById('studyBridgeGroup');
    if (!group || !cfg) return;
    const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
    const label = lang === 'zh' ? '釋經對照:' : 'Exegesis:';
    group.innerHTML = `<span class="study-bridge-label">${label}</span>` + cfg.bridges.map(b =>
      `<button class="study-bridge-chip" data-vk="${b.vk}" type="button">📖 ${lang === 'zh' ? b.label_zh : b.label_en}</button>`
    ).join('');
    group.querySelectorAll('.study-bridge-chip').forEach(btn => {
      btn.addEventListener('click', () => ExegesisDrawer.openForVerse(btn.dataset.vk));
    });
  }

  function loadStudyModule(studyId) {
    const cfg = STUDIES_CONFIG[studyId] || STUDIES_CONFIG['jewish-calendar'];
    activeStudyId = cfg.id;
    document.querySelectorAll('.study-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.study === activeStudyId);
    });
    const frame = document.getElementById('studyFrame');
    if (frame && frame.getAttribute('src') !== cfg.src) {
      frame.setAttribute('src', cfg.src);
    }
    renderStudyBridges(activeStudyId);
  }

  function setMode(mode, opts = {}) {
    if (mode === 'commentary') activeMode = 'commentary';
    else if (mode === 'studies') activeMode = 'studies';
    else activeMode = 'explorer';

    document.body.setAttribute('data-mode', activeMode);
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === activeMode);
    });

    if (activeMode === 'commentary') {
      const pid = opts.pid || activeParashahId || 1;
      activeParashahId = pid;
      highlightDockItem(pid);
      CommentaryReader.render(pid, opts.verseKey || null);
      if (!opts.skipHash) {
        const hash = opts.verseKey ? `#/commentary/${pid}#${opts.verseKey}` : `#/commentary/${pid}`;
        history.replaceState(null, '', hash);
      }
    } else if (activeMode === 'studies') {
      const sid = opts.studyId || activeStudyId || 'jewish-calendar';
      loadStudyModule(sid);
      if (!opts.skipHash) {
        history.replaceState(null, '', `#/studies/${sid}`);
      }
    } else {
      if (!opts.skipHash) {
        const activeView = document.querySelector('#explorerWorkspace .view.active');
        const vname = activeView ? activeView.id.replace('view-', '') : 'cmd-timeline';
        history.replaceState(null, '', `#/explorer/${vname}`);
      }
    }
  }

  function openCommentary(pid, verseKey = null) {
    setMode('commentary', { pid: Number(pid), verseKey });
  }

  function openStudy(studyId) {
    setMode('studies', { studyId });
  }

  function highlightDockItem(pid) {
    document.querySelectorAll('.dock-item').forEach(el => {
      const isAct = Number(el.dataset.pid) === Number(pid);
      el.classList.toggle('active', isAct);
      if (isAct) {
        el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    });
  }

  function renderParashahDock() {
    const dock = document.getElementById('parashahDockScroll');
    if (!dock || !crossIndex) return;
    const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
    const done = getCompleted();

    const filtered = crossIndex.parashahMeta.filter(p =>
      activeBookFilter === 'ALL' || p.book === activeBookFilter
    );

    dock.innerHTML = filtered.map(p => `
      <button class="dock-item ${p.id === activeParashahId ? 'active' : ''}" data-pid="${p.id}"
        title="Parashat ${p.name_en} · ${p.name_zh} (${p.name_he}) · ${p.range}">
        ${done.includes(p.id) ? '<span class="dock-done-dot"></span>' : ''}
        <span class="dock-num">${String(p.id).padStart(2, '0')}</span>
        <span class="dock-name">${lang === 'zh' ? p.name_zh : p.name_en}</span>
      </button>
    `).join('');

    dock.querySelectorAll('.dock-item').forEach(btn => {
      btn.addEventListener('click', () => {
        openCommentary(Number(btn.dataset.pid));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  function jumpToCurrentShabbat() {
    if (!crossIndex) return;
    const today = new Date().toISOString().slice(0, 10);
    const upcoming = crossIndex.parashahMeta.find(p => p.shabbatDate && p.shabbatDate >= today);
    const target = upcoming || crossIndex.parashahMeta[0];
    openCommentary(target.id);
  }

  // ── Cmd+K Global Search Modal ──
  let openSearchFn = null;
  let closeSearchFn = null;

  function initSearchModal() {
    const backdrop = document.getElementById('searchBackdrop');
    const input = document.getElementById('globalSearchInput');
    const resultsEl = document.getElementById('globalSearchResults');
    const trigger = document.getElementById('searchTriggerBtn');

    function openSearch() {
      backdrop.classList.add('open');
      input.value = '';
      renderSearchResults('');
      setTimeout(() => input.focus(), 30);
    }

    function closeSearch() {
      backdrop.classList.remove('open');
    }

    openSearchFn = openSearch;
    closeSearchFn = closeSearch;

    async function renderSearchResults(q) {
      if (!searchIndex) searchIndex = await TorahData.loadSearchIndex();
      const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
      const query = (q || '').trim().toLowerCase();
      const rows = [];

      // Direct verse jump detection (e.g., "Exo 20:2", "出 20:2")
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

      // Interactive Study Modules matching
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
          ).slice(0, 22)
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

      resultsEl.innerHTML = rows.length
        ? rows.map((r, i) => `
            <div class="search-item" data-idx="${i}">
              <span style="font-size:13.5px;color:var(--ink);">${r.title}</span>
              <span class="search-badge ${r.badge}">${r.badgeText}</span>
            </div>
          `).join('')
        : `<div style="padding:20px;text-align:center;color:var(--muted);font-size:13.5px;">No matching Study, Parashah, Mitzvah, Narrative, or Verse.</div>`;

      resultsEl.querySelectorAll('.search-item').forEach(el => {
        el.addEventListener('click', () => rows[Number(el.dataset.idx)].action());
      });
    }

    if (trigger) trigger.addEventListener('click', openSearch);
    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeSearch();
      });
    }
    if (input) input.addEventListener('input', (e) => renderSearchResults(e.target.value));

    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
      } else if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        openSearch();
      } else if (e.key === 'Escape' && backdrop.classList.contains('open')) {
        closeSearch();
      }
    });
  }

  // ── Non-destructive integration hooks into Explorer's CmdModal & Reading Plan ──
  function hookExplorerIntegrations() {
    const origOpenCmdModal = window.openCmdModal;
    if (typeof origOpenCmdModal === 'function') {
      window.openCmdModal = function (cmdId) {
        origOpenCmdModal(cmdId);
        const modal = document.getElementById('cmdModal');
        if (!modal) return;
        let btn = document.getElementById('modalExegesisBridgeBtn');
        if (!btn) {
          const box = modal.querySelector('.modal-box') || modal.firstElementChild;
          if (box) {
            const bar = document.createElement('div');
            bar.style.cssText = 'margin-top:16px;padding-top:14px;border-top:1px solid var(--border);display:flex;justify-content:flex-end;gap:10px;';
            bar.innerHTML = `<button id="modalExegesisBridgeBtn" class="drawer-primary-btn">📖 Hebrew Interlinear &amp; Exposition →</button>`;
            box.appendChild(bar);
            btn = document.getElementById('modalExegesisBridgeBtn');
          }
        }
        if (btn) {
          const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
          btn.textContent = lang === 'zh'
            ? '📖 開啟希伯來文逐字與釋經抽屜 →'
            : '📖 Open Hebrew Interlinear & Exegesis Drawer →';
          btn.onclick = () => {
            if (typeof window.closeCmdModal === 'function') window.closeCmdModal();
            ExegesisDrawer.openForCommandment(cmdId);
          };
        }
      };
    }

    const langBtn = document.getElementById('studioLangBtn');
    function updateStudioLabels() {
      const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
      if (langBtn) langBtn.textContent = lang === 'zh' ? 'EN' : '繁中';
      const expBtn = document.querySelector('.mode-btn[data-mode="explorer"]');
      const comBtn = document.querySelector('.mode-btn[data-mode="commentary"]');
      const stuBtn = document.querySelector('.mode-btn[data-mode="studies"]');
      if (expBtn) expBtn.textContent = lang === 'zh' ? '宏觀圖譜 Explorer' : 'Explorer Atlas';
      if (comBtn) comBtn.textContent = lang === 'zh' ? '經文釋經 Commentary' : 'Commentary';
      if (stuBtn) stuBtn.textContent = lang === 'zh' ? '專題互動 Studies' : 'Studies (3)';
      renderParashahDock();
      renderStudyBridges(activeStudyId);
      if (activeMode === 'commentary') CommentaryReader.render(activeParashahId);
    }

    if (langBtn) {
      langBtn.addEventListener('click', () => {
        if (typeof I18N !== 'undefined') {
          I18N.set(I18N.get() === 'zh' ? 'en' : 'zh');
        }
        updateStudioLabels();
      });
    }

    const readingView = document.getElementById('view-reading');
    if (readingView) {
      readingView.addEventListener('click', (e) => {
        setTimeout(syncProgressUI, 60);
        const titleEl = e.target.closest('.rp-name, .parashah-title');
        if (titleEl) {
          const card = titleEl.closest('[data-id], .rp-card');
          const numText = card ? card.textContent.match(/#?(\d{1,2})\b/) : null;
          if (numText) {
            openCommentary(Number(numText[1]));
          }
        }
      });
    }

    updateStudioLabels();
  }

  // ── Hash Router ──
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
      setMode('explorer', { skipHash: true });
      if (typeof window.showView === 'function') window.showView(expMatch[1]);
      return;
    }
    setMode('explorer', { skipHash: true });
  }

  async function init() {
    InterlinearUI.initTooltip();
    ExegesisDrawer.init();
    crossIndex = await TorahData.loadCrossIndex();

    // Wire Mode Switcher
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => setMode(btn.dataset.mode));
    });

    // Wire Study Sub-Tabs
    document.querySelectorAll('.study-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => openStudy(btn.dataset.study));
    });

    // Wire Book Filter Pills in Parashah Dock
    document.querySelectorAll('.book-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        activeBookFilter = pill.dataset.book;
        document.querySelectorAll('.book-pill').forEach(p => p.classList.toggle('active', p === pill));
        renderParashahDock();
      });
    });

    // Wire Shabbat Quick Jump
    const shabbatBtn = document.getElementById('shabbatJumpBtn');
    if (shabbatBtn) shabbatBtn.addEventListener('click', jumpToCurrentShabbat);

    // Wire CUV Parallel Toggle
    const cuvBtn = document.getElementById('studioCuvBtn');
    if (cuvBtn) {
      cuvBtn.classList.add('active');
      cuvBtn.addEventListener('click', () => {
        showCuv = !showCuv;
        cuvBtn.classList.toggle('active', showCuv);
        document.body.classList.toggle('hide-cuv', !showCuv);
      });
    }

    // Wire Grammar Highlight Filter Popover
    const gramBtn = document.getElementById('grammarFilterBtn');
    const gramPop = document.getElementById('grammarPopover');
    if (gramBtn && gramPop) {
      gramBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        gramPop.classList.toggle('open');
      });
      document.addEventListener('click', (e) => {
        if (!gramPop.contains(e.target) && e.target !== gramBtn) gramPop.classList.remove('open');
      });
      gramPop.querySelectorAll('input[type="checkbox"]').forEach(cb => {
        cb.addEventListener('change', () => {
          document.body.classList.toggle(`hide-${cb.dataset.cls}`, !cb.checked);
        });
      });
    }

    // Wire Progress Pill -> Jump to Reading Plan
    const progPill = document.getElementById('studioProgressPill');
    if (progPill) {
      progPill.addEventListener('click', () => {
        setMode('explorer');
        if (typeof window.showView === 'function') window.showView('reading');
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
    });

    renderParashahDock();
    syncProgressUI();
    initSearchModal();
    hookExplorerIntegrations();

    window.addEventListener('hashchange', handleRoute);
    handleRoute();
  }

  document.addEventListener('DOMContentLoaded', init);

  return { setMode, openCommentary, openStudy, syncProgressUI };
})();
