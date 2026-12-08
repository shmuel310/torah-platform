// ============================================================================
// EXEGESIS-DRAWER.JS — Unified Bilingual Slide-Over / Bottom-Sheet Inspector
// ============================================================================

window.ExegesisDrawer = (function () {
  let activeState = null;

  function els() {
    return {
      backdrop: document.getElementById('drawerBackdrop'),
      drawer: document.getElementById('exegesisDrawer'),
      kicker: document.getElementById('drawerKicker'),
      title: document.getElementById('drawerTitle'),
      body: document.getElementById('drawerBody'),
      openFullBtn: document.getElementById('drawerOpenFullBtn'),
      metaInfo: document.getElementById('drawerMetaInfo')
    };
  }

  function isOpen() {
    const { drawer } = els();
    return Boolean(drawer && drawer.classList.contains('open'));
  }

  function close() {
    const { backdrop, drawer } = els();
    if (backdrop) backdrop.classList.remove('open');
    if (drawer) drawer.classList.remove('open');
  }

  function showLoading(kickerText, titleText) {
    const { backdrop, drawer, kicker, title, body } = els();
    const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
    kicker.textContent = kickerText;
    title.textContent = titleText;
    body.innerHTML = `<div style="padding:40px 12px;text-align:center;color:var(--muted);font-size:14px;">${lang === 'zh' ? '正在載入馬所拉希伯來逐字釋經與神學詮釋…' : 'Loading Masoretic interlinear & theological exposition…'}</div>`;
    backdrop.classList.add('open');
    drawer.classList.add('open');
  }

  async function renderVerseContext({ pid, verseKey, kickerText, titleText, subtitleHtml }) {
    showLoading(kickerText, titleText);

    try {
      const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
      const [ci, rawPdata, zhData] = await Promise.all([
        TorahData.loadCrossIndex(),
        TorahData.loadParashah(pid),
        lang === 'zh' ? TorahData.loadParashahZh(pid) : Promise.resolve(null)
      ]);
      const curLang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
      const pdata = TorahData.resolveLocalizedParashah(rawPdata, zhData, curLang);
      const found = verseKey ? TorahData.findVerseInParashah(pdata, verseKey) : null;
      const { body, openFullBtn, metaInfo } = els();

      let html = subtitleHtml || '';

      if (found) {
        html += `<div class="il-card" style="padding:10px 14px;margin-bottom:16px;">`;
        html += InterlinearUI.renderVerseRow(found.verse, ci, { compact: true });
        html += `</div>`;

        if (found.exposition && found.exposition.length) {
          html += `<div class="comm-expo-main" style="margin-top:16px;">`;
          html += `<div style="font-family:var(--font-mono);font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:var(--muted);margin-bottom:6px;">${curLang === 'zh' ? '經文釋經 · Theological Exposition' : 'Theological Exposition'}</div>`;
          for (const ex of found.exposition) {
            html += `<h3 style="font-size:17px;margin-top:8px;">${ex.vref ? `<span class="vref-chip">${ex.vref}</span>` : ''}<span>${ex.heading_display || ex.heading}</span></h3>`;
            html += (ex.html_display || ex.html);
          }
          html += `</div>`;
        }

        if (found.marginaliaHtml) {
          html += `<div class="comm-marginalia" style="position:static;margin-top:18px;">${found.marginaliaHtml}</div>`;
        }
      } else {
        html += `<p style="font-family:var(--font-serif);font-size:16px;color:var(--ink2);line-height:1.68;">${pdata.heroSummary_display || pdata.heroSummary || ''}</p>`;
        if (pdata.parts[0] && pdata.parts[0].verses.length) {
          html += `<div class="il-card" style="padding:10px 14px;">`;
          html += InterlinearUI.renderVerseRow(pdata.parts[0].verses[0], ci, { compact: true });
          html += `</div>`;
        }
      }

      body.innerHTML = html;

      body.querySelectorAll('[data-open-cmd]').forEach(btn => {
        btn.addEventListener('click', () => openForCommandment(btn.dataset.openCmd));
      });
      body.querySelectorAll('[data-open-nar]').forEach(btn => {
        btn.addEventListener('click', () => openForNarrative(btn.dataset.openNar));
      });

      metaInfo.textContent = curLang === 'zh'
        ? `第 ${pdata.id} 篇 · ${pdata.name_zh} (${pdata.range_zh})`
        : `Parashah #${pdata.id} · ${pdata.name_en} (${pdata.range})`;
      openFullBtn.textContent = curLang === 'zh'
        ? '在釋經模式開啟整篇 →'
        : 'Open Full Parashah →';
      openFullBtn.onclick = () => {
        close();
        window.TorahStudio.openCommentary(pid, verseKey);
      };
    } catch (err) {
      els().body.innerHTML = `<p style="color:var(--neg-fg);padding:16px;">Could not load commentary shard: ${err.message}</p>`;
    }
  }

  async function openForCommandment(cmdId) {
    activeState = { kind: 'cmd', id: Number(cmdId) };
    const ci = await TorahData.loadCrossIndex();
    const cmd = typeof COMMANDMENTS !== 'undefined' ? COMMANDMENTS.find(c => c.id === Number(cmdId)) : null;
    if (!cmd) return;
    const link = ci.cmdToParashah[String(cmdId)] || { parashahId: 1, verseKey: null };

    const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
    const isPos = cmd.polarity === 'P' || cmd.type === 'positive';
    const polText = isPos
      ? (lang === 'zh' ? '積極誡命 (當行 · 248)' : 'Positive Mitzvah (248)')
      : (lang === 'zh' ? '消極禁令 (不可 · 365)' : 'Negative Mitzvah (365)');
    const bookMeta = (typeof BOOKS !== 'undefined' && BOOKS[cmd.book]) ? BOOKS[cmd.book] : null;
    const bookName = bookMeta ? (lang === 'zh' ? bookMeta.name_zh : bookMeta.name_en) : cmd.book;

    const subtitleHtml = `
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
        <span class="mitzvah-pill ${isPos ? 'pos' : ''}" style="cursor:default;">${polText}</span>
        <span class="comm-stat-chip">${bookName}</span>
        <span class="comm-stat-chip">${lang === 'zh' ? cmd.category_zh : cmd.category_name}</span>
      </div>
      <div class="drawer-cmd-meta">
        <div class="drawer-meta-box">
          <div class="drawer-meta-lbl">${lang === 'zh' ? '每週讀經篇章' : 'Weekly Portion'}</div>
          <div class="drawer-meta-val">${lang === 'zh' ? `${cmd.parashah_zh || ''} (${cmd.parashah || ''})` : (cmd.parashah || '-')}</div>
        </div>
        <div class="drawer-meta-box">
          <div class="drawer-meta-lbl">${lang === 'zh' ? '法典子類別' : 'Subcategory'}</div>
          <div class="drawer-meta-val">${cmd.subcategory || '-'}</div>
        </div>
        <div class="drawer-meta-box">
          <div class="drawer-meta-lbl">${lang === 'zh' ? '教育之書編號' : 'Sefer HaChinuch'}</div>
          <div class="drawer-meta-val">${cmd.chinuch ? `#${cmd.chinuch}` : '-'}</div>
        </div>
      </div>
    `;

    renderVerseContext({
      pid: link.parashahId,
      verseKey: link.verseKey,
      kickerText: `MITZVAH #${cmd.id} · ${lang === 'zh' ? cmd.ref_zh : cmd.ref}`,
      titleText: lang === 'zh' ? `${cmd.title_zh}` : cmd.title_en,
      subtitleHtml
    });
  }

  async function openForNarrative(narId) {
    activeState = { kind: 'nar', id: narId };
    const ci = await TorahData.loadCrossIndex();
    const nar = typeof NARRATIVES !== 'undefined' ? NARRATIVES.find(n => n.id === narId) : null;
    const link = ci.narToParashah[narId];
    if (!nar || !link || !link.parashahId) return;

    const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
    const chars = (nar.characters && nar.characters.length)
      ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">${nar.characters.map(ch => `<span class="comm-stat-chip">${ch}</span>`).join('')}</div>`
      : '';
    renderVerseContext({
      pid: link.parashahId,
      verseKey: link.verseKey,
      kickerText: `${lang === 'zh' ? '歷史敘事' : 'NARRATIVE'} · ${nar.id}`,
      titleText: lang === 'zh' ? `${nar.title_zh}` : nar.title_en,
      subtitleHtml: chars
    });
  }

  async function openForVerse(verseKey) {
    activeState = { kind: 'verse', id: verseKey };
    const ci = await TorahData.loadCrossIndex();
    const pid = ci.verseToParashah[verseKey];
    if (!pid) return;
    const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
    renderVerseContext({
      pid,
      verseKey,
      kickerText: `${lang === 'zh' ? '經文釋經' : 'VERSE EXEGESIS'} · ${verseKey}`,
      titleText: verseKey,
      subtitleHtml: ''
    });
  }

  function refreshLanguage() {
    if (!isOpen() || !activeState) return;
    if (activeState.kind === 'cmd') openForCommandment(activeState.id);
    else if (activeState.kind === 'nar') openForNarrative(activeState.id);
    else if (activeState.kind === 'verse') openForVerse(activeState.id);
  }

  function init() {
    const { backdrop, drawer } = els();
    const closeBtn = document.getElementById('drawerCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', close);
    if (backdrop) backdrop.addEventListener('click', close);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) close();
    });
    if (typeof I18N !== 'undefined' && I18N.onChange) {
      I18N.onChange(refreshLanguage);
    }
  }

  return { init, close, isOpen, openForCommandment, openForNarrative, openForVerse };
})();
