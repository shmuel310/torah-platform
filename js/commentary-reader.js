// ============================================================================
// COMMENTARY-READER.JS — Full 54-Parashah Bilingual Archival Commentary Reader
// ============================================================================

window.CommentaryReader = (function () {
  const BOOK_ACCENTS = {
    Gen: { main: 'var(--gen)', soft: 'var(--gen-light)', en: 'Genesis', zh: '創世記' },
    Exo: { main: 'var(--exo)', soft: 'var(--exo-light)', en: 'Exodus', zh: '出埃及記' },
    Lev: { main: 'var(--lev)', soft: 'var(--lev-light)', en: 'Leviticus', zh: '利未記' },
    Num: { main: 'var(--num)', soft: 'var(--num-light)', en: 'Numbers', zh: '民數記' },
    Deu: { main: 'var(--deu)', soft: 'var(--deu-light)', en: 'Deuteronomy', zh: '申命記' }
  };

  let activeParashahId = 1;

  function getCompletedList() {
    try {
      return JSON.parse(localStorage.getItem('torah_parashot_completed') || '[]');
    } catch (e) {
      return [];
    }
  }

  function toggleParashahDone(pid) {
    const list = getCompletedList();
    const idx = list.indexOf(pid);
    if (idx === -1) list.push(pid);
    else list.splice(idx, 1);
    try {
      localStorage.setItem('torah_parashot_completed', JSON.stringify(list));
    } catch (e) {}
    if (window.TorahStudio) window.TorahStudio.syncProgressUI();
    return idx === -1;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function render(pid, targetVerseKey = null) {
    activeParashahId = Number(pid) || 1;
    const mount = document.getElementById('commentaryMount');
    if (!mount) return;

    const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
    mount.innerHTML = `<div style="padding:64px 20px;text-align:center;color:var(--muted);font-size:15px;">${lang === 'zh' ? `正在載入第 ${activeParashahId} 篇釋經…` : `Loading Parashah #${activeParashahId}…`}</div>`;

    try {
      const [ci, rawPdata, zhData] = await Promise.all([
        TorahData.loadCrossIndex(),
        TorahData.loadParashah(activeParashahId),
        lang === 'zh' ? TorahData.loadParashahZh(activeParashahId) : Promise.resolve(null)
      ]);
      const curLang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
      const pdata = TorahData.resolveLocalizedParashah(rawPdata, zhData, curLang);
      const bk = BOOK_ACCENTS[pdata.book] || BOOK_ACCENTS.Gen;

      document.documentElement.style.setProperty('--book-accent', bk.main);
      document.documentElement.style.setProperty('--book-accent-soft', bk.soft);

      // Update Parashah Selector Bar
      const pickerLabel = document.getElementById('parashahPickerLabel');
      if (pickerLabel) {
        pickerLabel.textContent = curLang === 'zh'
          ? `第 ${String(pdata.id).padStart(2, '0')} 篇 · ${pdata.name_zh} (${pdata.range_zh})`
          : `#${String(pdata.id).padStart(2, '0')} · ${pdata.name_en} (${pdata.range})`;
      }
      const prevArrow = document.getElementById('parashahPrevArrow');
      const nextArrow = document.getElementById('parashahNextArrow');
      if (prevArrow) prevArrow.disabled = pdata.id <= 1;
      if (nextArrow) nextArrow.disabled = pdata.id >= 54;

      const isDone = getCompletedList().includes(pdata.id);
      const doneLabel = isDone
        ? (curLang === 'zh' ? '✓ 已完成研讀' : '✓ Marked Complete')
        : (curLang === 'zh' ? '標記為已研讀' : 'Mark as Read');

      const cmdIds = pdata.commandments || [];
      const narIds = TorahData.getNarrativesForParashah(pdata.id, ci);
      const relatedStudies = TorahData.getRelatedStudiesForParashah(pdata.id);

      let crossLinksRows = '';
      if (cmdIds.length && typeof COMMANDMENTS !== 'undefined') {
        const chips = cmdIds.slice(0, 10).map(cid => {
          const c = COMMANDMENTS.find(x => x.id === cid);
          if (!c) return '';
          const isPos = c.polarity === 'P' || c.type === 'positive';
          const lbl = curLang === 'zh' ? c.title_zh : c.title_en;
          const shortLbl = lbl.length > 20 ? lbl.slice(0, 20) + '…' : lbl;
          return `<button type="button" class="mitzvah-pill ${isPos ? 'pos' : ''}" data-open-cmd="${cid}" title="${escapeHtml(lbl)}">${c.polarity}#${cid} · ${escapeHtml(shortLbl)}</button>`;
        }).join('');
        const extra = cmdIds.length > 10
          ? `<span class="comm-stat-chip">+${cmdIds.length - 10} ${curLang === 'zh' ? '條' : 'more'}</span>`
          : '';
        crossLinksRows += `
          <div class="comm-cl-row">
            <span class="comm-cl-label">${curLang === 'zh' ? `本篇誡命 (${cmdIds.length})` : `Mitzvot (${cmdIds.length})`}</span>
            ${chips}${extra}
          </div>
        `;
      }

      if (narIds.length && typeof NARRATIVES !== 'undefined') {
        const nChips = narIds.slice(0, 6).map(nid => {
          const n = NARRATIVES.find(x => x.id === nid);
          if (!n) return '';
          const lbl = curLang === 'zh' ? n.title_zh : n.title_en;
          return `<button type="button" class="nar-pill" data-open-nar="${nid}">${escapeHtml(lbl)}</button>`;
        }).join('');
        crossLinksRows += `
          <div class="comm-cl-row">
            <span class="comm-cl-label">${curLang === 'zh' ? `歷史敘事 (${narIds.length})` : `Narratives (${narIds.length})`}</span>
            ${nChips}
          </div>
        `;
      }

      if (relatedStudies.length) {
        const sChips = relatedStudies.map(st =>
          `<button type="button" class="comm-study-chip" data-open-study="${st.id}">${curLang === 'zh' ? st.title_zh : st.title_en} →</button>`
        ).join('');
        crossLinksRows += `
          <div class="comm-cl-row">
            <span class="comm-cl-label">${curLang === 'zh' ? '相關專題互動' : 'Related Study'}</span>
            ${sChips}
          </div>
        `;
      }

      const crossLinksHtml = crossLinksRows
        ? `<section class="comm-crosslinks" aria-label="Contextual Cross-Links">${crossLinksRows}</section>`
        : '';

      const tocHtml = pdata.parts.map(pt =>
        `<a class="comm-toc-link" href="#part-${pt.id}">${escapeHtml(pt.title_display || pt.title)}${pt.ref ? ` · ${escapeHtml(pt.ref)}` : ''}</a>`
      ).join('');

      const partsHtml = pdata.parts.map(pt => {
        const versesHtml = pt.verses.map(v => InterlinearUI.renderVerseRow(v, ci)).join('');
        const expoHtml = pt.exposition.map(ex => `
          <div class="expo-block">
            ${(ex.vref || ex.heading_display || ex.heading) ? `<h3>${ex.vref ? `<span class="vref-chip">${escapeHtml(ex.vref)}</span>` : ''}<span>${ex.heading_display || ex.heading}</span></h3>` : ''}
            ${ex.html_display || ex.html}
          </div>
        `).join('');

        return `
          <section class="comm-part" id="part-${pt.id}">
            <div class="comm-part-header">
              <h2>${pt.title_display || pt.title}</h2>
              <span class="comm-part-ref">${escapeHtml(pt.ref)}</span>
            </div>
            <div class="il-card">
              ${versesHtml}
            </div>
            <div class="comm-expo-grid">
              <div class="comm-expo-main">${expoHtml}</div>
              <aside class="comm-marginalia">${pt.marginaliaHtml_display || pt.marginaliaHtml || ''}</aside>
            </div>
          </section>
        `;
      }).join('');

      const prevMeta = pdata.id > 1 ? ci.parashahMeta[pdata.id - 2] : null;
      const nextMeta = pdata.id < 54 ? ci.parashahMeta[pdata.id] : null;
      const prevBtn = prevMeta
        ? `<button type="button" class="comm-nav-btn prev" data-jump-pid="${prevMeta.id}">← #${prevMeta.id} ${curLang === 'zh' ? prevMeta.name_zh : prevMeta.name_en}</button>`
        : `<span></span>`;
      const nextBtn = nextMeta
        ? `<button type="button" class="comm-nav-btn next" data-jump-pid="${nextMeta.id}">#${nextMeta.id} ${curLang === 'zh' ? nextMeta.name_zh : nextMeta.name_en} →</button>`
        : `<span></span>`;

      const displayTitle = curLang === 'zh'
        ? (pdata.title_display || `${pdata.name_zh} · ${pdata.title_en}`)
        : pdata.title_en;
      const displaySummary = pdata.heroSummary_display || pdata.heroSummary || '';
      const displayIntro = pdata.introHtml_display || pdata.introHtml || '';

      mount.innerHTML = `
        <div class="comm-container">
          <header class="comm-hero">
            <div>
              <div class="comm-book-kicker">
                <span>${curLang === 'zh' ? `第 ${String(pdata.id).padStart(2, '0')} / 54 篇` : `PARASHAH ${String(pdata.id).padStart(2, '0')} / 54`}</span>
                <span>·</span>
                <span>${curLang === 'zh' ? `${bk.zh} ${pdata.range}` : `${bk.en} ${pdata.range}`}</span>
                ${pdata.shabbatDate ? `<span>· Shabbat ${pdata.shabbatDate}</span>` : ''}
              </div>
              <h1>
                ${displayTitle}
                ${pdata.name_he ? `<span class="comm-hero-he" dir="rtl" lang="he">${pdata.name_he}</span>` : ''}
              </h1>
              <p class="comm-hero-zh">${curLang === 'zh' ? `${pdata.name_en} · ${pdata.range_zh}` : `${pdata.name_zh} · ${pdata.range_zh}`}</p>
              ${displaySummary ? `<p class="comm-hero-summary">${displaySummary}</p>` : ''}
            </div>
            <div class="comm-hero-actions">
              <div class="comm-stat-badges">
                <span class="comm-stat-chip">${pdata.stats.verses} ${curLang === 'zh' ? '節經文' : 'verses'}</span>
                <span class="comm-stat-chip">${pdata.stats.words.toLocaleString()} ${curLang === 'zh' ? '希伯來字' : 'Hebrew words'}</span>
                <span class="comm-stat-chip">${cmdIds.length} ${curLang === 'zh' ? '條誡命' : 'Mitzvot'}</span>
              </div>
              <button type="button" id="commDoneBtn" class="comm-done-btn ${isDone ? 'done' : ''}">${doneLabel}</button>
            </div>
          </header>

          ${crossLinksHtml}
          ${tocHtml ? `<nav class="comm-part-toc" aria-label="Parashah Sections">${tocHtml}</nav>` : ''}
          ${displayIntro ? `<section class="comm-intro">${displayIntro}</section>` : ''}
          ${partsHtml}
          ${pdata.bibliographyHtml ? `<section class="comm-bib">${pdata.bibliographyHtml}</section>` : ''}

          <div class="comm-prev-next">
            ${prevBtn}
            ${nextBtn}
          </div>
        </div>
      `;

      const doneBtn = document.getElementById('commDoneBtn');
      if (doneBtn) {
        doneBtn.addEventListener('click', () => {
          const nowDone = toggleParashahDone(pdata.id);
          const l = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
          doneBtn.classList.toggle('done', nowDone);
          doneBtn.textContent = nowDone
            ? (l === 'zh' ? '✓ 已完成研讀' : '✓ Marked Complete')
            : (l === 'zh' ? '標記為已研讀' : 'Mark as Read');
        });
      }

      mount.querySelectorAll('[data-jump-pid]').forEach(btn => {
        btn.addEventListener('click', () => {
          window.TorahStudio.openCommentary(Number(btn.dataset.jumpPid));
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });

      mount.querySelectorAll('[data-open-cmd]').forEach(btn => {
        btn.addEventListener('click', () => ExegesisDrawer.openForCommandment(btn.dataset.openCmd));
      });
      mount.querySelectorAll('[data-open-nar]').forEach(btn => {
        btn.addEventListener('click', () => ExegesisDrawer.openForNarrative(btn.dataset.openNar));
      });
      mount.querySelectorAll('[data-open-study]').forEach(btn => {
        btn.addEventListener('click', () => window.TorahStudio.openStudy(btn.dataset.openStudy));
      });

      if (targetVerseKey) {
        const el = document.getElementById(`v-${targetVerseKey.replace(/:/g, '-')}`);
        if (el) {
          setTimeout(() => {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.classList.add('verse-flash');
            setTimeout(() => el.classList.remove('verse-flash'), 2200);
          }, 80);
        }
      }
    } catch (err) {
      mount.innerHTML = `<div class="comm-container"><p style="color:var(--neg-fg);">Error loading Parashah: ${err.message}</p></div>`;
    }
  }

  return {
    render,
    getActiveId: () => activeParashahId
  };
})();
