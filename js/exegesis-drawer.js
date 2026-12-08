// ============================================================================
// EXEGESIS-DRAWER.JS — Slide-Over Verse-Exegesis Inspector (Macro -> Micro)
// ============================================================================

window.ExegesisDrawer = (function () {
  let currentTarget = null;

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

  function close() {
    const { backdrop, drawer } = els();
    if (backdrop) backdrop.classList.remove('open');
    if (drawer) drawer.classList.remove('open');
  }

  function showLoading(kickerText, titleText) {
    const { backdrop, drawer, kicker, title, body } = els();
    kicker.textContent = kickerText;
    title.textContent = titleText;
    body.innerHTML = `<div style="padding:40px 12px;text-align:center;color:var(--muted);font-size:14px;">Loading Masoretic interlinear &amp; exposition…</div>`;
    backdrop.classList.add('open');
    drawer.classList.add('open');
  }

  async function renderVerseContext({ pid, verseKey, kickerText, titleText, subtitleHtml }) {
    currentTarget = { pid, verseKey };
    showLoading(kickerText, titleText);

    try {
      const [ci, pdata] = await Promise.all([
        TorahData.loadCrossIndex(),
        TorahData.loadParashah(pid)
      ]);
      const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
      const found = verseKey ? TorahData.findVerseInParashah(pdata, verseKey) : null;
      const { body, openFullBtn, metaInfo } = els();

      let html = subtitleHtml || '';
      if (found) {
        html += `<div class="il-card" style="padding:10px 12px;">`;
        html += InterlinearUI.renderVerseRow(found.verse, ci, { compact: true });
        html += `</div>`;

        if (found.exposition && found.exposition.length) {
          html += `<div class="comm-expo-main" style="margin-top:16px;">`;
          html += `<div style="font-family:var(--font-mono);font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:var(--muted);margin-bottom:6px;">Theological Exposition · 經文釋經</div>`;
          for (const ex of found.exposition) {
            html += `<h3 style="font-size:16.5px;margin-top:8px;">${ex.vref ? `<span class="vref-chip">${ex.vref}</span>` : ''}<span>${ex.heading}</span></h3>`;
            html += ex.html;
          }
          html += `</div>`;
        }

        if (found.marginaliaHtml) {
          html += `<div class="comm-marginalia" style="position:static;margin-top:18px;">${found.marginaliaHtml}</div>`;
        }
      } else {
        // Fallback: show Parashah hero + first part preview
        html += `<p style="font-family:var(--font-serif);font-size:15.5px;color:var(--ink2);line-height:1.65;">${pdata.heroSummary || ''}</p>`;
        if (pdata.parts[0] && pdata.parts[0].verses.length) {
          html += `<div class="il-card" style="padding:10px 12px;">`;
          html += InterlinearUI.renderVerseRow(pdata.parts[0].verses[0], ci, { compact: true });
          html += `</div>`;
        }
      }

      body.innerHTML = html;
      metaInfo.textContent = lang === 'zh'
        ? `${pdata.name_zh} · ${pdata.range_zh}`
        : `Parashat ${pdata.name_en} · ${pdata.range}`;
      openFullBtn.textContent = lang === 'zh'
        ? '在釋經模式開啟整篇 →'
        : 'Open Full Parashah →';
      openFullBtn.onclick = () => {
        close();
        window.TorahStudio.openCommentary(pid, verseKey);
      };
    } catch (err) {
      els().body.innerHTML = `<p style="color:#B91C1C;">Could not load commentary shard: ${err.message}</p>`;
    }
  }

  async function openForCommandment(cmdId) {
    const ci = await TorahData.loadCrossIndex();
    const cmd = typeof COMMANDMENTS !== 'undefined' ? COMMANDMENTS.find(c => c.id === Number(cmdId)) : null;
    const link = ci.cmdToParashah[String(cmdId)];
    if (!cmd || !link || !link.parashahId) return;

    const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
    const polText = cmd.polarity === 'P'
      ? (lang === 'zh' ? '積極誡命 Positive' : 'Positive Commandment')
      : (lang === 'zh' ? '禁止誡命 Negative' : 'Negative Commandment');

    const subtitleHtml = `
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
        <span class="comm-stat-chip">${polText} #${cmd.id}</span>
        <span class="comm-stat-chip">${lang === 'zh' ? cmd.ref_zh : cmd.ref}</span>
      </div>
    `;
    renderVerseContext({
      pid: link.parashahId,
      verseKey: link.verseKey,
      kickerText: `MITZVAH #${cmd.id} · ${cmd.ref}`,
      titleText: lang === 'zh' ? `${cmd.title_zh} (${cmd.title_en})` : cmd.title_en,
      subtitleHtml
    });
  }

  async function openForNarrative(narId) {
    const ci = await TorahData.loadCrossIndex();
    const nar = typeof NARRATIVES !== 'undefined' ? NARRATIVES.find(n => n.id === narId) : null;
    const link = ci.narToParashah[narId];
    if (!nar || !link || !link.parashahId) return;

    const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
    renderVerseContext({
      pid: link.parashahId,
      verseKey: link.verseKey,
      kickerText: `NARRATIVE · ${nar.id}`,
      titleText: lang === 'zh' ? `${nar.title_zh} (${nar.title_en})` : nar.title_en,
      subtitleHtml: ''
    });
  }

  async function openForVerse(verseKey) {
    const ci = await TorahData.loadCrossIndex();
    const pid = ci.verseToParashah[verseKey];
    if (!pid) return;
    renderVerseContext({
      pid,
      verseKey,
      kickerText: `VERSE EXEGESIS · ${verseKey}`,
      titleText: verseKey,
      subtitleHtml: ''
    });
  }

  function init() {
    const { backdrop, drawer } = els();
    const closeBtn = document.getElementById('drawerCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', close);
    if (backdrop) backdrop.addEventListener('click', close);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer && drawer.classList.contains('open')) close();
    });
  }

  return { init, close, openForCommandment, openForNarrative, openForVerse };
})();
