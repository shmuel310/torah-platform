// ============================================================================
// STUDIES/GENESIS-FAMILY.JS — Native Unified Genesis Family Dynamics Explorer
// Zero Tailwind/FontAwesome CDN · Unified Archival Tokens · Bilingual UI · Exegesis Bridges
// ============================================================================

window.StudyGenesisFamily = (function () {
  const EN_NAMES = {
    abraham:  { name: 'Abraham',  label: 'Founding Patriarch' },
    sarah:    { name: 'Sarah',    label: 'Founding Matriarch' },
    laban:    { name: 'Laban',    label: 'Aramean Uncle' },
    isaac:    { name: 'Isaac',    label: '2nd Patriarch' },
    rebekah:  { name: 'Rebekah',  label: '2nd Matriarch' },
    esau:     { name: 'Esau',     label: 'Firstborn Twin' },
    jacob:    { name: 'Jacob',    label: 'Israel (3rd Patriarch)' },
    leah:     { name: 'Leah',     label: 'Elder Wife' },
    rachel:   { name: 'Rachel',   label: 'Beloved Wife' },
    bilhah:   { name: 'Bilhah',   label: 'Rachel’s Maidservant' },
    zilpah:   { name: 'Zilpah',   label: 'Leah’s Maidservant' },
    reuben:   { name: 'Reuben',   label: '1st Son (Leah)' },
    simeon:   { name: 'Simeon',   label: '2nd Son (Leah)' },
    levi:     { name: 'Levi',     label: '3rd Son (Leah)' },
    judah:    { name: 'Judah',    label: '4th Son (Leah)' },
    dan:      { name: 'Dan',      label: '5th Son (Bilhah)' },
    naphtali: { name: 'Naphtali', label: '6th Son (Bilhah)' },
    gad:      { name: 'Gad',      label: '7th Son (Zilpah)' },
    asher:    { name: 'Asher',    label: '8th Son (Zilpah)' },
    issachar: { name: 'Issachar', label: '9th Son (Leah)' },
    zebulun:  { name: 'Zebulun',  label: '10th Son (Leah)' },
    dinah:    { name: 'Dinah',    label: 'Daughter (Leah)' },
    joseph:   { name: 'Joseph',   label: '11th Son (Rachel)' },
    benjamin: { name: 'Benjamin', label: '12th Son (Rachel)' },
    tamar:    { name: 'Tamar',    label: 'Judah’s Daughter-in-Law' },
    onan:     { name: 'Onan',     label: 'Judah’s Son' },
    shelah:   { name: 'Shelah',   label: 'Judah’s Son' },
    perez:    { name: 'Perez',    label: 'Twin of Tamar' },
    zerah:    { name: 'Zerah',    label: 'Twin of Tamar' },
    manasseh: { name: 'Manasseh', label: 'Joseph’s Elder Son' },
    ephraim:  { name: 'Ephraim',  label: 'Joseph’s Younger Son' }
  };

  let activeNodeId = 'jacob';
  let activeSubTab = 'events';
  let activeSubsystem = 'all';
  let activeTheoryKey = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function parseGenesisVerseKey(refStr) {
    const m = String(refStr || '').match(/(\d+)\s*[:：]\s*(\d+)/);
    return m ? `GEN:${Number(m[1])}:${Number(m[2])}` : 'GEN:12:1';
  }

  function subsystemMatches(id, node) {
    if (activeSubsystem === 'all') return true;
    const role = String(node.role || '');
    if (activeSubsystem === 'leah') {
      return id === 'leah' || id === 'jacob' || role.includes('leah') || ['tamar', 'onan', 'shelah', 'perez', 'zerah'].includes(id);
    }
    if (activeSubsystem === 'rachel') {
      return id === 'rachel' || id === 'jacob' || role.includes('rachel') || ['manasseh', 'ephraim'].includes(id);
    }
    return true;
  }

  function formatAnalysisBlock(analysis, lang) {
    if (!analysis) return '';
    if (typeof analysis === 'string') return `<p>${escapeHtml(analysis)}</p>`;
    const parts = [];
    if (analysis.plot) {
      parts.push(`<div class="gf-ana-item"><strong>${lang === 'zh' ? '敘事情境與行為：' : 'Narrative Context: '}</strong>${escapeHtml(analysis.plot)}</div>`);
    }
    if (analysis.dynamics) {
      parts.push(`<div class="gf-ana-item"><strong>${lang === 'zh' ? '家庭系統動力學剖析：' : 'Family Systems Dynamics: '}</strong>${escapeHtml(analysis.dynamics)}</div>`);
    }
    return parts.join('');
  }

  function render(mountEl) {
    if (!mountEl || !window.GENESIS_FAMILY_DATA) return;
    const { familyData, theoryDatabase } = window.GENESIS_FAMILY_DATA;
    const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
    const node = familyData.nodes[activeNodeId] || familyData.nodes.jacob;
    const enMeta = EN_NAMES[node.id] || { name: node.id, label: '' };

    const gens = [1, 2, 3, 4, 5];
    const genTitles = {
      1: { zh: '第一代 · 立約起點', en: 'Gen 1 · Founding Covenant' },
      2: { zh: '第二代 · 應許延續', en: 'Gen 2 · Promise & Rivalry' },
      3: { zh: '第三代 · 雙妻與僕婢系統', en: 'Gen 3 · Jacob & Four Matriarchs' },
      4: { zh: '第四代 · 十二支派與底拿', en: 'Gen 4 · Twelve Tribes & Dinah' },
      5: { zh: '第五代 · 猶大與約瑟後裔', en: 'Gen 5 · Judah & Joseph Lines' }
    };

    const treeHtml = gens.map(g => {
      const members = Object.values(familyData.nodes).filter(n => n.gen === g);
      if (!members.length) return '';
      const chips = members.map(m => {
        const isAct = m.id === activeNodeId;
        const dim = !subsystemMatches(m.id, m);
        const en = EN_NAMES[m.id] || { name: m.id, label: '' };
        const roleTag = String(m.role || '').includes('rachel') ? 'rachel'
          : (String(m.role || '').includes('leah') ? 'leah' : 'base');
        return `
          <button type="button" class="gf-node gf-role-${roleTag} ${isAct ? 'active' : ''} ${dim ? 'dimmed' : ''}" data-gf-node="${m.id}">
            <span class="gf-node-name">${lang === 'zh' ? m.name : en.name}</span>
            <span class="gf-node-role">${lang === 'zh' ? m.label : en.label}</span>
          </button>
        `;
      }).join('');
      return `
        <div class="gf-gen-row">
          <div class="gf-gen-label">${lang === 'zh' ? genTitles[g].zh : genTitles[g].en}</div>
          <div class="gf-gen-nodes">${chips}</div>
        </div>
      `;
    }).join('');

    const units = Object.values(familyData.units).filter(u =>
      Array.isArray(u.characters) && u.characters.includes(activeNodeId)
    );

    const theorySet = new Set();
    units.forEach(u => {
      if (Array.isArray(u.theory)) {
        u.theory.forEach(t => { if (t) theorySet.add(String(t).trim()); });
      } else if (typeof u.theory === 'string') {
        u.theory.split(/[、,\/]/).map(s => s.trim()).filter(Boolean).forEach(t => theorySet.add(t));
      }
    });

    const theoryBadgesHtml = Array.from(theorySet).map(t => `
      <button type="button" class="comm-stat-chip gf-theory-btn ${activeTheoryKey === t ? 'active' : ''}" data-theory="${escapeHtml(t)}">${escapeHtml(t)}</button>
    `).join('');

    const unitsHtml = units.length
      ? units.map(u => {
          const vk = parseGenesisVerseKey(u.scripture);
          const analysis = (u.analyses && (u.analyses[activeNodeId] || Object.values(u.analyses)[0])) || null;
          if (activeSubTab === 'events') {
            return `
              <div class="gf-unit-card">
                <div class="gf-unit-head">
                  <h4>${escapeHtml(u.title)}</h4>
                  <button type="button" class="study-bridge-chip" data-open-vk="${vk}">${escapeHtml(u.scripture)} →</button>
                </div>
                ${u.scriptureText ? `<blockquote class="jc-quote" style="margin:10px 0 0;">${escapeHtml(u.scriptureText)}</blockquote>` : ''}
              </div>
            `;
          }
          return `
            <div class="gf-unit-card">
              <div class="gf-unit-head">
                <h4>${escapeHtml(u.title)}</h4>
                <button type="button" class="study-bridge-chip" data-open-vk="${vk}">${escapeHtml(u.scripture)} →</button>
              </div>
              <div class="gf-analysis-body">${formatAnalysisBlock(analysis, lang)}</div>
            </div>
          `;
        }).join('')
      : `<p class="gf-empty">${lang === 'zh' ? '此成員在主要代際單元中作為結構節點呈現，請點選其父母或手足查看完整事件分析。' : 'This member appears as a structural node; select a parent or sibling to inspect detailed narrative units.'}</p>`;

    let theoryDetailHtml = '';
    if (activeTheoryKey) {
      let data = theoryDatabase[activeTheoryKey];
      if (!data) {
        const matchKey = Object.keys(theoryDatabase).find(k => k.includes(activeTheoryKey) || activeTheoryKey.includes(k));
        if (matchKey) data = theoryDatabase[matchKey];
      }
      if (data) {
        theoryDetailHtml = `
          <div class="gf-theory-panel">
            <div class="gf-theory-head">
              <strong>${escapeHtml(data.name || activeTheoryKey)}</strong>
              <button type="button" class="gf-theory-close" id="gfCloseTheory" aria-label="Close theory note">&times;</button>
            </div>
            ${data.def ? `<p><strong>${lang === 'zh' ? '理論定義：' : 'Definition: '}</strong>${escapeHtml(data.def)}</p>` : ''}
            ${data.impact ? `<p><strong>${lang === 'zh' ? '代際影響：' : 'Systemic Impact: '}</strong>${escapeHtml(data.impact)}</p>` : ''}
            ${data.example ? `<p><strong>${lang === 'zh' ? '創世記體現：' : 'In Genesis: '}</strong>${escapeHtml(data.example)}</p>` : ''}
          </div>
        `;
      }
    }

    mountEl.innerHTML = `
      <div class="study-page">
        <header class="study-header">
          <div>
            <div class="study-kicker">${lang === 'zh' ? '專題互動研究 · 家庭系統理論與敘事神學' : 'THEMATIC STUDY · GENESIS FAMILY SYSTEMS'}</div>
            <h2>${lang === 'zh' ? '創世記家族動力學剖析系統' : 'Genesis Family Dynamics & Intergenerational Systems'}</h2>
            <p class="study-lead">${lang === 'zh'
              ? '橫跨亞伯拉罕至以法蓮五代 31 位成員，剖析父母偏愛、代孕三角化、跨代創傷與和解之路。點選任一成員或經文按鈕，直接對照馬所拉希伯來釋經。'
              : 'Interactive 5-generation systems map (31 figures from Abraham to Ephraim) examining triangulation, parental favoritism, and reconciliation. Click any member or Genesis reference to open live Masoretic verse exegesis.'}</p>
          </div>
          <div class="gf-subsys-pills">
            <button type="button" class="study-pill ${activeSubsystem === 'all' ? 'active' : ''}" data-subsys="all">${lang === 'zh' ? '全家族 (31)' : 'All Family (31)'}</button>
            <button type="button" class="study-pill ${activeSubsystem === 'leah' ? 'active' : ''}" data-subsys="leah">${lang === 'zh' ? '利亞子系統' : 'Leah Line'}</button>
            <button type="button" class="study-pill ${activeSubsystem === 'rachel' ? 'active' : ''}" data-subsys="rachel">${lang === 'zh' ? '拉結子系統' : 'Rachel Line'}</button>
          </div>
        </header>

        <div class="gf-layout">
          <div class="study-card gf-tree-card">${treeHtml}</div>

          <div class="study-card gf-inspector-card">
            <div class="gf-insp-head">
              <div>
                <span class="comm-stat-chip">${lang === 'zh' ? `第 ${node.gen} 代` : `Gen ${node.gen}`}</span>
                <h3 class="gf-insp-title">${lang === 'zh' ? `${node.name} · ${enMeta.name}` : `${enMeta.name} · ${node.name}`}</h3>
                <div class="gf-insp-role">${lang === 'zh' ? node.label : enMeta.label}</div>
              </div>
            </div>

            <p class="gf-insp-desc">${escapeHtml(node.desc || '')}</p>

            <div class="gf-meta-grid">
              <div><span>${lang === 'zh' ? '父親' : 'Father'}</span><strong>${escapeHtml(node.father || '—')}</strong></div>
              <div><span>${lang === 'zh' ? '母親' : 'Mother'}</span><strong>${escapeHtml(node.mother || '—')}</strong></div>
              <div><span>${lang === 'zh' ? '配偶' : 'Spouse'}</span><strong>${escapeHtml(node.spouse || '—')}</strong></div>
            </div>

            ${theoryBadgesHtml ? `
              <div class="gf-theories-wrap">
                <div class="gf-sub-label">${lang === 'zh' ? '相關心理與系統理論（點擊展開註釋）' : 'Systemic Theories (Click to Inspect)'}</div>
                <div class="gf-theory-chips">${theoryBadgesHtml}</div>
                ${theoryDetailHtml}
              </div>
            ` : ''}

            <div class="gf-tabs">
              <button type="button" class="gf-tab ${activeSubTab === 'events' ? 'active' : ''}" data-gftab="events">${lang === 'zh' ? `參與事件與經文 (${units.length})` : `Events & Scripture (${units.length})`}</button>
              <button type="button" class="gf-tab ${activeSubTab === 'dynamics' ? 'active' : ''}" data-gftab="dynamics">${lang === 'zh' ? '跨代動力深度剖析' : 'Systemic Analysis'}</button>
            </div>

            <div class="gf-units-list">${unitsHtml}</div>
          </div>
        </div>
      </div>
    `;

    mountEl.querySelectorAll('[data-gf-node]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeNodeId = btn.dataset.gfNode;
        activeTheoryKey = null;
        render(mountEl);
      });
    });

    mountEl.querySelectorAll('[data-subsys]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeSubsystem = btn.dataset.subsys;
        render(mountEl);
      });
    });

    mountEl.querySelectorAll('[data-gftab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeSubTab = btn.dataset.gftab;
        render(mountEl);
      });
    });

    mountEl.querySelectorAll('[data-theory]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.theory;
        activeTheoryKey = activeTheoryKey === key ? null : key;
        render(mountEl);
      });
    });

    const closeTh = mountEl.querySelector('#gfCloseTheory');
    if (closeTh) {
      closeTh.addEventListener('click', () => {
        activeTheoryKey = null;
        render(mountEl);
      });
    }

    mountEl.querySelectorAll('[data-open-vk]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.ExegesisDrawer) window.ExegesisDrawer.openForVerse(btn.dataset.openVk);
      });
    });
  }

  return { render };
})();
