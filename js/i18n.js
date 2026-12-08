// ============================================================================
// I18N.JS — Unified Event-Driven Bilingual Engine (繁體中文 / English)
// Single source of truth across Overview, Commentary, Atlas, Drawer & Studies
// ============================================================================
const I18N = (() => {
  let lang = localStorage.getItem('torah-lang') || 'zh';
  const listeners = new Set();

  function apply() {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';

    document.querySelectorAll('[data-en][data-zh]').forEach(el => {
      const val = el.getAttribute(`data-${lang}`);
      if (val !== null) el.textContent = val;
    });

    document.querySelectorAll('[data-placeholder-en][data-placeholder-zh]').forEach(el => {
      const val = el.getAttribute(`data-placeholder-${lang}`);
      if (val !== null) el.placeholder = val;
    });

    document.querySelectorAll('[data-aria-en][data-aria-zh]').forEach(el => {
      const val = el.getAttribute(`data-aria-${lang}`);
      if (val !== null) el.setAttribute('aria-label', val);
    });

    document.querySelectorAll('[data-title-en][data-title-zh]').forEach(el => {
      const val = el.getAttribute(`data-title-${lang}`);
      if (val !== null) el.title = val;
    });

    document.querySelectorAll('.lang-seg-btn, .lang-btn').forEach(b => {
      const isAct = b.dataset.lang === lang;
      b.classList.toggle('active', isAct);
      b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });

    // Update legacy Explorer search placeholders
    const searchCmd = document.getElementById('cmdSearchInput');
    if (searchCmd) {
      searchCmd.placeholder = lang === 'zh'
        ? '搜尋誡命內容、經文或編號...'
        : 'Search commandments, refs, or numbers...';
    }
    const searchNar = document.getElementById('narSearchInput');
    if (searchNar) {
      searchNar.placeholder = lang === 'zh'
        ? '搜尋歷史事件、人物或經文...'
        : 'Search narrative events, people, or refs...';
    }

    if (window.updateStatPills) window.updateStatPills();
  }

  function set(newLang) {
    const normalized = newLang === 'en' ? 'en' : 'zh';
    if (normalized === lang) {
      apply();
      return;
    }
    lang = normalized;
    try { localStorage.setItem('torah-lang', lang); } catch (e) {}
    apply();

    // Announce change politely to screen readers
    const live = document.getElementById('a11yLiveRegion');
    if (live) {
      live.textContent = lang === 'zh' ? '已切換為繁體中文介面' : 'Switched interface to English';
    }

    // Re-render all Explorer views if loaded
    if (window.updateStatPills) window.updateStatPills();
    if (window.buildCoverageGrid) window.buildCoverageGrid();
    if (window.rebuildTimelines) window.rebuildTimelines();
    if (window.renderMatrix) window.renderMatrix();
    if (window.renderStats) window.renderStats();
    if (window.renderReadingPlan) window.renderReadingPlan();
    if (window.renderJourneyMap) window.renderJourneyMap();
    if (window.renderTorahWheel) window.renderTorahWheel();
    if (window.renderCategoryGrid) window.renderCategoryGrid();

    // Notify all subscribed Studio modules
    listeners.forEach(fn => {
      try { fn(lang); } catch (e) { console.error('I18N listener error:', e); }
    });
  }

  function toggle(targetLang) {
    if (targetLang === 'zh' || targetLang === 'en') {
      set(targetLang);
    } else {
      set(lang === 'zh' ? 'en' : 'zh');
    }
  }

  function get() {
    return lang;
  }

  function t(obj, field) {
    if (!obj) return '';
    const zhKey = field + '_zh';
    const enKey = field + '_en';
    return lang === 'zh'
      ? (obj[zhKey] || obj[enKey] || '')
      : (obj[enKey] || obj[zhKey] || '');
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.add(fn);
    return () => listeners.delete(fn);
  }

  document.addEventListener('DOMContentLoaded', () => {
    apply();
    document.querySelectorAll('.lang-seg-btn, .lang-btn').forEach(b => {
      b.addEventListener('click', () => set(b.dataset.lang));
    });
  });

  return { apply, set, toggle, get, t, onChange };
})();
