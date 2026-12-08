// ============================================================================
// INTERLINEAR.JS — Shared Hebrew/JPS/CUV Renderer + Smart Floating Tooltip
// ============================================================================

window.InterlinearUI = (function () {
  let tooltipEl = null;

  function initTooltip() {
    if (tooltipEl) return;
    tooltipEl = document.createElement('div');
    tooltipEl.className = 'he-tooltip';
    document.body.appendChild(tooltipEl);

    function showTip(hw, clientX, clientY) {
      const tip = hw.getAttribute('data-tip');
      if (!tip) return;
      tooltipEl.textContent = tip;
      tooltipEl.classList.add('visible');

      const rect = tooltipEl.getBoundingClientRect();
      const pad = 12;
      let left = clientX - rect.width / 2;
      let top = clientY - rect.height - 14;
      if (left < pad) left = pad;
      if (left + rect.width > window.innerWidth - pad) {
        left = window.innerWidth - rect.width - pad;
      }
      if (top < pad) {
        top = clientY + 18;
      }
      tooltipEl.style.left = `${left}px`;
      tooltipEl.style.top = `${top}px`;
    }

    function hideTip() {
      tooltipEl.classList.remove('visible');
    }

    document.addEventListener('mouseover', (e) => {
      const hw = e.target.closest('.hw');
      if (hw) showTip(hw, e.clientX, e.clientY);
    });
    document.addEventListener('mousemove', (e) => {
      const hw = e.target.closest('.hw');
      if (hw && tooltipEl.classList.contains('visible')) {
        showTip(hw, e.clientX, e.clientY);
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest('.hw')) hideTip();
    });
    document.addEventListener('click', (e) => {
      const hw = e.target.closest('.hw');
      if (hw) {
        const r = hw.getBoundingClientRect();
        showTip(hw, r.left + r.width / 2, r.top);
      } else {
        hideTip();
      }
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderVerseRow(verse, crossIndex, opts = {}) {
    const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
    const cmdIds = (crossIndex && crossIndex.verseToCmds && crossIndex.verseToCmds[verse.key]) || [];
    const narIds = (crossIndex && crossIndex.verseToNarratives && crossIndex.verseToNarratives[verse.key]) || [];

    const badgesHtml = [];
    if (cmdIds.length && typeof COMMANDMENTS !== 'undefined') {
      for (const cid of cmdIds.slice(0, 4)) {
        const c = COMMANDMENTS.find(x => x.id === cid);
        if (!c) continue;
        const polClass = c.polarity === 'P' ? 'pos' : 'neg';
        const label = lang === 'zh' ? c.title_zh : c.title_en;
        const shortLabel = label.length > 22 ? label.slice(0, 22) + '…' : label;
        badgesHtml.push(
          `<button class="mitzvah-pill ${polClass}" data-open-cmd="${cid}" title="${escapeHtml(label)}">${c.polarity}#${cid} · ${escapeHtml(shortLabel)}</button>`
        );
      }
      if (cmdIds.length > 4) {
        badgesHtml.push(`<span class="il-vkey">+${cmdIds.length - 4}</span>`);
      }
    }

    if (narIds.length && typeof NARRATIVES !== 'undefined' && !opts.compact) {
      for (const nid of narIds.slice(0, 2)) {
        const n = NARRATIVES.find(x => x.id === nid);
        if (!n) continue;
        const label = lang === 'zh' ? n.title_zh : n.title_en;
        badgesHtml.push(
          `<button class="nar-pill" data-open-nar="${nid}">${escapeHtml(label)}</button>`
        );
      }
    }

    const cuvBlock = verse.cuv
      ? `<p class="il-cuv-line"><span style="font-family:var(--font-mono);font-size:10.5px;color:var(--muted);margin-right:6px;">和合本</span>${escapeHtml(verse.cuv)}</p>`
      : '';
    const noteBlock = verse.note
      ? `<p class="il-note-line">${escapeHtml(verse.note)}</p>`
      : '';

    return `
      <div class="il-row-item" id="v-${verse.key.replace(/:/g, '-')}" data-vkey="${verse.key}">
        <div class="il-row-top">
          <span class="il-vkey">${verse.key}</span>
          <div class="il-badges">${badgesHtml.join('')}</div>
        </div>
        <p class="il-he-line" dir="rtl" lang="he">${verse.heHtml}</p>
        <p class="il-jps-line">${escapeHtml(verse.jps)}</p>
        ${cuvBlock}
        ${noteBlock}
      </div>
    `;
  }

  return { initTooltip, renderVerseRow };
})();
