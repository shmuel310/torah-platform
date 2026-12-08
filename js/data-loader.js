// ============================================================================
// DATA-LOADER.JS — Lazy-Loading Shard Cache & Cross-Index Service
// ============================================================================

window.TorahData = (function () {
  let crossIndexPromise = null;
  let searchIndexPromise = null;
  const parashahCache = new Map();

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
    });
    parashahCache.set(id, p);
    return p;
  }

  function findVerseInParashah(pdata, verseKey) {
    if (!pdata || !verseKey) return null;
    for (const part of pdata.parts) {
      const idx = part.verses.findIndex(v => v.key === verseKey);
      if (idx !== -1) {
        // Find matching exposition blocks
        const matchingExpo = part.exposition.filter(ex =>
          (ex.verseKeys && ex.verseKeys.includes(verseKey))
        );
        return {
          part,
          verse: part.verses[idx],
          prevVerse: idx > 0 ? part.verses[idx - 1] : null,
          nextVerse: idx < part.verses.length - 1 ? part.verses[idx + 1] : null,
          exposition: matchingExpo.length ? matchingExpo : part.exposition.slice(0, 1),
          marginaliaHtml: part.marginaliaHtml || ''
        };
      }
    }
    return null;
  }

  // Parse user-typed verse queries like "Gen 1:1", "EXO 20:2", "出 20:2", "申命記 6:4"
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

  return {
    loadCrossIndex,
    loadSearchIndex,
    loadParashah,
    findVerseInParashah,
    parseQuickVerseQuery
  };
})();
