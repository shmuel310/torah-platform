// ============================================================================
// DATA-LOADER.JS — Lazy-Loading Shard Cache, Bilingual Commentary & Cross-Index
// ============================================================================

window.TorahData = (function () {
  let crossIndexPromise = null;
  let searchIndexPromise = null;
  const parashahCache = new Map();
  const parashahZhCache = new Map();

  function loadCrossIndex() {
    if (!crossIndexPromise) {
      crossIndexPromise = fetch('data/cross-index.json').then(r => {
        if (!r.ok) throw new Error('Failed to load cross-index.json');
        return r.json();
      });
    }
    return crossIndexPromise;
  }

  function loadSearchIndex() {
    if (!searchIndexPromise) {
      searchIndexPromise = fetch('data/search-index.json').then(r => {
        if (!r.ok) throw new Error('Failed to load search-index.json');
        return r.json();
      });
    }
    return searchIndexPromise;
  }

  function loadParashah(pid) {
    const id = Number(pid);
    if (parashahCache.has(id)) {
      return Promise.resolve(parashahCache.get(id));
    }
    const padded = String(id).padStart(2, '0');
    const p = fetch(`data/commentary/${padded}.json`).then(r => {
      if (!r.ok) throw new Error(`Failed to load commentary/${padded}.json`);
      return r.json();
    }).then(data => {
      parashahCache.set(id, data);
      return data;
    }).catch(err => {
      parashahCache.delete(id);
      throw err;
    });
    parashahCache.set(id, p);
    return p;
  }

  // Lazy-load full Traditional Chinese translation shard (data/commentary-zh/XX.json)
  function loadParashahZh(pid) {
    const id = Number(pid);
    if (parashahZhCache.has(id)) {
      return Promise.resolve(parashahZhCache.get(id));
    }
    const padded = String(id).padStart(2, '0');
    const p = fetch(`data/commentary-zh/${padded}.json`).then(r => {
      if (!r.ok) return null;
      return r.json();
    }).then(data => {
      parashahZhCache.set(id, data);
      return data;
    }).catch(() => {
      parashahZhCache.set(id, null);
      return null;
    });
    parashahZhCache.set(id, p);
    return p;
  }

  // Merge zh translation shard onto English base parashah data non-destructively
  function resolveLocalizedParashah(pdata, zhData, lang) {
    if (lang !== 'zh' || !zhData) return pdata;
    const partsZh = zhData.parts || {};
    const notesZh = zhData.notes || {};
    return {
      ...pdata,
      title_display: zhData.title_zh || pdata.name_zh || pdata.title_en,
      heroSummary_display: zhData.heroSummary_zh || pdata.heroSummary,
      introHtml_display: zhData.introHtml_zh || pdata.introHtml,
      parts: pdata.parts.map(pt => {
        const pzh = partsZh[pt.id] || {};
        const expoZh = pzh.exposition || [];
        return {
          ...pt,
          title_display: pzh.title_zh || pt.title,
          marginaliaHtml_display: pzh.marginaliaHtml_zh || pt.marginaliaHtml,
          exposition: pt.exposition.map((ex, i) => ({
            ...ex,
            heading_display: (expoZh[i] && expoZh[i].heading_zh) || ex.heading,
            html_display: (expoZh[i] && expoZh[i].html_zh) || ex.html
          })),
          verses: pt.verses.map(v => ({
            ...v,
            note_display: notesZh[v.key] || v.note
          }))
        };
      })
    };
  }

  function findVerseInParashah(pdata, verseKey) {
    if (!pdata || !verseKey) return null;
    for (const part of pdata.parts) {
      const idx = part.verses.findIndex(v => v.key === verseKey);
      if (idx !== -1) {
        const matchingExpo = part.exposition.filter(ex =>
          (ex.verseKeys && ex.verseKeys.includes(verseKey))
        );
        return {
          part,
          verse: part.verses[idx],
          prevVerse: idx > 0 ? part.verses[idx - 1] : null,
          nextVerse: idx < part.verses.length - 1 ? part.verses[idx + 1] : null,
          exposition: matchingExpo.length ? matchingExpo : part.exposition.slice(0, 1),
          marginaliaHtml: part.marginaliaHtml_display || part.marginaliaHtml || ''
        };
      }
    }
    return null;
  }

  function parseQuickVerseQuery(q) {
    const s = (q || '').trim();
    const bookAliases = [
      { re: /^(?:gen(?:esis)?|創(?:世記)?)\s*(\d+)[:：](\d+)$/i, code: 'GEN' },
      { re: /^(?:exo(?:d|dus)?|出(?:埃及記)?)\s*(\d+)[:：](\d+)$/i, code: 'EXO' },
      { re: /^(?:lev(?:iticus)?|利(?:未記)?)\s*(\d+)[:：](\d+)$/i, code: 'LEV' },
      { re: /^(?:num(?:bers)?|民(?:數記)?)\s*(\d+)[:：](\d+)$/i, code: 'NUM' },
      { re: /^(?:deu(?:t|teronomy)?|申(?:命記)?)\s*(\d+)[:：](\d+)$/i, code: 'DEU' }
    ];
    for (const item of bookAliases) {
      const m = s.match(item.re);
      if (m) return `${item.code}:${Number(m[1])}:${Number(m[2])}`;
    }
    return null;
  }

  function getRelatedStudiesForParashah(pid) {
    const id = Number(pid);
    const out = [];
    if (id === 1 || id === 2) {
      out.push({ id: 'patriarchs-lifespan', title_zh: '始祖壽命世代圖', title_en: 'Patriarchs Lifespan' });
    }
    if (id >= 3 && id <= 12) {
      out.push({ id: 'genesis-family', title_zh: '創世記家族動力學', title_en: 'Genesis Family Dynamics' });
    }
    if ([15, 21, 31, 41, 47].includes(id)) {
      out.push({ id: 'jewish-calendar', title_zh: '猶太節期與農業循環', title_en: 'Jewish Calendar & Cycle' });
    }
    return out;
  }

  function getNarrativesForParashah(pid, crossIndex) {
    if (!crossIndex || !crossIndex.narToParashah) return [];
    const target = Number(pid);
    const ids = [];
    for (const [nid, info] of Object.entries(crossIndex.narToParashah)) {
      if (info && Number(info.parashahId) === target) {
        ids.push(nid);
      }
    }
    return ids;
  }

  return {
    loadCrossIndex,
    loadSearchIndex,
    loadParashah,
    loadParashahZh,
    resolveLocalizedParashah,
    findVerseInParashah,
    parseQuickVerseQuery,
    getRelatedStudiesForParashah,
    getNarrativesForParashah
  };
})();
