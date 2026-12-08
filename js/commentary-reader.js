// ============================================================================
// COMMENTARY-READER.JS — Full 54-Parashah Archival Commentary View
// ============================================================================

window.CommentaryReader = (function () {
  const BOOK_ACCENTS = {
    Gen: { main: '#4A5D73', soft: '#E8ECF1', en: 'Genesis', zh: '創世記' },
    Exo: { main: '#934B43', soft: '#F7ECEB', en: 'Exodus', zh: '出埃及記' },
    Lev: { main: '#B5924C', soft: '#FAF4E8', en: 'Leviticus', zh: '利未記' },
    Num: { main: '#C89634', soft: '#FAF3E5', en: 'Numbers', zh: '民數記' },
    Deu: { main: '#526851', soft: '#EEF2EE', en: 'Deuteronomy', zh: '申命記' }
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

  async function render(pid, targetVerseKey = null) {
    activeParashahId = Number(pid) || 1;
    const mount = document.getElementById('commentaryMount');
    if (!mount) return;

    mount.innerHTML = `<div style="padding:64px 20px;text-align:center;color:var(--muted);font-size:15px;">Loading Parashah #${activeParashahId}…</div>`;

    try {
      const [ci, pdata] = await Promise.all([
        TorahData.loadCrossIndex(),
        TorahData.loadParashah(activeParashahId)
      ]);
      const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
      const bk = BOOK_ACCENTS[pdata.book] || BOOK_ACCENTS.Gen;

      // Apply active book accent CSS variables
      document.documentElement.style.setProperty('--book-accent', bk.main);
      document.documentElement.style.setProperty('--book-accent-soft', bk.soft);

      const isDone = getCompletedList().includes(pdata.id);
      const doneLabel = isDone
        ? (lang === 'zh' ? '✓ 已完成研讀' : '✓ Marked Complete')
        : (lang === 'zh' ? '標記為已研讀' : 'Mark as Read');

      const tocHtml = pdata.parts.map(pt =>
        `<a class="comm-toc-link" href="#part-${pt.id}">${pt.title}${pt.ref ? ` · ${pt.ref}` : ''}</a>`
      ).join('');

      const partsHtml = pdata.parts.map(pt => {
        const versesHtml = pt.verses.map(v => InterlinearUI.renderVerseRow(v, ci)).join('');
        const expoHtml = pt.exposition.map(ex => `
          <div class="expo-block">
            ${(ex.vref || ex.heading) ? `<h3>${ex.vref ? `<span class="vref-chip">${ex.vref}</span>` : ''}<span>${ex.heading}</span></h3>` : ''}
            ${ex.html}
          </div>
        `).join('');

        return `
          <section class="comm-part" id="part-${pt.id}">
            <div class="comm-part-header">
              <h2>${pt.title}</h2>
              <span class="comm-part-ref">${pt.ref}</span>
            </div>
            <div class="il-card">
              ${versesHtml}
            </div>
            <div class="comm-expo-grid">
              <div class="comm-expo-main">${expoHtml}</div>
              <aside class="comm-marginalia">${pt.marginaliaHtml || ''}</aside>
            </div>
          </section>
        `;
      }).join('');

      const prevBtn = pdata.id > 1
        ? `<button class="comm-nav-btn" data-jump-pid="${pdata.id - 1}">← ${lang === 'zh' ? '上一篇' : 'Previous Parashah'} (#${pdata.id - 1})</button>`
        : `<span></span>`;
      const nextBtn = pdata.id < 54
        ? `<button class="comm-nav-btn" data-jump-pid="${pdata.id + 1}">${lang === 'zh' ? '下一篇' : 'Next Parashah'} (#${pdata.id + 1}) →</button>`
        : `<span></span>`;

      mount.innerHTML = `
        <div class="comm-container">
          <header class="comm-hero">
            <div>
              <div class="comm-book-kicker">
                <span>PARASHAH ${String(pdata.id).padStart(2, '0')} / 54</span>
                <span>·</span>
                <span>${lang === 'zh' ? `${bk.zh} ${pdata.range}` : `${bk.en} ${pdata.range}`}</span>
                ${pdata.shabbatDate ? `<span>· Shabbat ${pdata.shabbatDate}</span>` : ''}
              </div>
              <h1>
                ${pdata.title_en}
                ${pdata.name_he ? `<span class="comm-hero-he" dir="rtl" lang="he">${pdata.name_he}</span>` : ''}
              </h1>
              <p class="comm-hero-zh">${pdata.name_zh} · ${pdata.range_zh}</p>
              ${pdata.heroSummary ? `<p class="comm-hero-summary">${pdata.heroSummary}</p>` : ''}
            </div>
            <div class="comm-hero-actions">
              <div class="comm-stat-badges">
                <span class="comm-stat-chip">${pdata.stats.verses} ${lang === 'zh' ? '節經文' : 'verses'}</span>
                <span class="comm-stat-chip">${pdata.stats.words.toLocaleString()} ${lang === 'zh' ? '希伯來字' : 'Hebrew words'}</span>
                <span class="comm-stat-chip">${(pdata.commandments || []).length} ${lang === 'zh' ? '條誡命' : 'Mitzvot'}</span>
              </div>
              <button id="commDoneBtn" class="comm-done-btn ${isDone ? 'done' : ''}">${doneLabel}</button>
            </div>
          </header>

          ${tocHtml ? `<nav class="comm-part-toc">${tocHtml}</nav>` : ''}
          ${pdata.introHtml ? `<section class="comm-intro">${pdata.introHtml}</section>` : ''}
          ${partsHtml}
          ${pdata.bibliographyHtml ? `<section class="comm-bib">${pdata.bibliographyHtml}</section>` : ''}

          <div class="comm-prev-next">
            ${prevBtn}
            ${nextBtn}
          </div>
        </div>
      `;

      // Bind Mark Complete button
      const doneBtn = document.getElementById('commDoneBtn');
      if (doneBtn) {
        doneBtn.addEventListener('click', () => {
          const nowDone = toggleParashahDone(pdata.id);
          doneBtn.classList.toggle('done', nowDone);
          doneBtn.textContent = nowDone
            ? (lang === 'zh' ? '✓ 已完成研讀' : '✓ Marked Complete')
            : (lang === 'zh' ? '標記為已研讀' : 'Mark as Read');
        });
      }

      // Bind Prev/Next buttons
      mount.querySelectorAll('[data-jump-pid]').forEach(btn => {
        btn.addEventListener('click', () => {
          window.TorahStudio.openCommentary(Number(btn.dataset.jumpPid));
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });

      // Bind inline Mitzvah & Narrative badges inside interlinear
      mount.querySelectorAll('[data-open-cmd]').forEach(btn => {
        btn.addEventListener('click', () => ExegesisDrawer.openForCommandment(btn.dataset.openCmd));
      });
      mount.querySelectorAll('[data-open-nar]').forEach(btn => {
        btn.addEventListener('click', () => ExegesisDrawer.openForNarrative(btn.dataset.openNar));
      });

      // Smooth-scroll to target verse if specified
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
      mount.innerHTML = `<div class="comm-container"><p style="color:#B91C1C;">Error loading Parashah: ${err.message}</p></div>`;
    }
  }

  return {
    render,
    getActiveId: () => activeParashahId
  };
})();
