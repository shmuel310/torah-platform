// ============================================================================
// APP.JS — Atlas Core Helpers, Coverage Grid & Unified Drawer Bridge
// ============================================================================

const BOOKS = {
  Gen: { abbr: '創', abbr_en: 'Gen', main: '#3B536B', light: '#E8EEF4', name_en: 'Genesis',     name_zh: '創世記' },
  Exo: { abbr: '出', abbr_en: 'Exo', main: '#9B3D35', light: '#F9ECEA', name_en: 'Exodus',      name_zh: '出埃及記' },
  Lev: { abbr: '利', abbr_en: 'Lev', main: '#967026', light: '#FBF4E4', name_en: 'Leviticus',   name_zh: '利未記' },
  Num: { abbr: '民', abbr_en: 'Num', main: '#A8761E', light: '#FBF2E1', name_en: 'Numbers',     name_zh: '民數記' },
  Deu: { abbr: '申', abbr_en: 'Deu', main: '#3E5C42', light: '#EAF1EB', name_en: 'Deuteronomy', name_zh: '申命記' }
};
const BOOK_KEYS = ['Gen', 'Exo', 'Lev', 'Num', 'Deu'];

function bookCount(item) {
  return BOOK_KEYS.filter(k => item.books && item.books[k]).length;
}

function refsText(books) {
  if (!books) return '';
  const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
  return BOOK_KEYS
    .filter(k => books[k])
    .map(k => `${lang === 'zh' ? BOOKS[k].name_zh : BOOKS[k].name_en} ${books[k]}`)
    .join(' · ');
}

function dotClass(item) {
  const n = bookCount(item);
  if (n >= 5) return 'd5';
  if (n === 4) return 'd4';
  if (n === 3) return 'd3';
  if (n === 2) return 'd2';
  for (const k of BOOK_KEYS) {
    if (item.books && item.books[k]) return 'd1-' + k.toLowerCase();
  }
  return 'd2';
}

function bookBadge(item, bookKey) {
  const has = item.books && item.books[bookKey];
  const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
  const abbr = lang === 'zh' ? BOOKS[bookKey].abbr : (BOOKS[bookKey].abbr_en || BOOKS[bookKey].abbr);
  return has
    ? `<div class="badge b-${bookKey.toLowerCase()}-on">${abbr}</div>`
    : `<div class="badge b-off">${abbr}</div>`;
}

function allBadges(item) {
  return `<div class="badges">${BOOK_KEYS.map(k => bookBadge(item, k)).join('')}</div>`;
}

// Unified 1-click Commandment Inspector: opens ExegesisDrawer directly!
function openCmdModal(cmdId) {
  if (window.ExegesisDrawer && typeof window.ExegesisDrawer.openForCommandment === 'function') {
    window.ExegesisDrawer.openForCommandment(cmdId);
  }
}

function closeCmdModal() {
  if (window.ExegesisDrawer && typeof window.ExegesisDrawer.close === 'function') {
    window.ExegesisDrawer.close();
  }
}

// ── Stats pills ──
function updateStatPills() {
  if (typeof COMMANDMENTS === 'undefined') return;
  const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
  BOOK_KEYS.forEach(k => {
    const el = document.getElementById('s' + k);
    if (el) {
      const count = COMMANDMENTS.filter(c => c.books && c.books[k]).length;
      const abbr = lang === 'zh' ? BOOKS[k].abbr : BOOKS[k].abbr_en;
      el.textContent = `${abbr}: ${count}`;
    }
  });
}

// ── Coverage Grid (613 interactive dots) ──
function buildCoverageGrid() {
  if (typeof COMMANDMENTS === 'undefined') return;
  const grid = document.getElementById('covGrid');
  if (!grid) return;
  grid.innerHTML = '';
  const lang = typeof I18N !== 'undefined' ? I18N.get() : 'zh';
  const frag = document.createDocumentFragment();
  COMMANDMENTS.forEach(c => {
    const d = document.createElement('button');
    d.type = 'button';
    d.className = `cdot ${dotClass(c)}`;
    d.style.border = 'none';
    d.style.padding = '0';
    const ref = lang === 'zh' ? c.ref_zh : c.ref;
    const title = I18N.t(c, 'title');
    d.title = `#${c.id}: ${title} (${ref})`;
    d.setAttribute('aria-label', `#${c.id} ${title}`);
    d.addEventListener('click', () => openCmdModal(c.id));
    frag.appendChild(d);
  });
  grid.appendChild(frag);
}

// ── Atlas View Switcher ──
function showView(name, opts = {}) {
  document.querySelectorAll('.vtab').forEach(b => {
    const isAct = b.dataset.view === name;
    b.classList.toggle('active', isAct);
    b.setAttribute('aria-selected', isAct ? 'true' : 'false');
  });
  document.querySelectorAll('#explorerWorkspace .view').forEach(v => {
    v.classList.toggle('active', v.id === `view-${name}`);
  });

  const covStrip = document.querySelector('.coverage-strip');
  if (covStrip) {
    covStrip.style.display = (name === 'cmd-timeline' || name === 'matrix') ? '' : 'none';
  }

  if (name === 'map' && window.renderJourneyMap) window.renderJourneyMap();
  if (name === 'radial' && window.renderTorahWheel) window.renderTorahWheel();
  if (name === 'category-grid' && window.renderCategoryGrid) window.renderCategoryGrid();
  if (name === 'reading' && window.renderReadingPlan) window.renderReadingPlan();
  if (name === 'stats' && window.renderStats) window.renderStats();
  if (name === 'matrix' && window.renderMatrix) window.renderMatrix();

  if (!opts.skipHash && document.body.getAttribute('data-mode') === 'explorer') {
    const targetHash = `#/explorer/${name}`;
    if (window.location.hash !== targetHash) {
      history.pushState(null, '', targetHash);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  buildCoverageGrid();
  updateStatPills();

  document.querySelectorAll('.vtab').forEach(b => {
    b.addEventListener('click', () => showView(b.dataset.view));
  });
});

window.buildCoverageGrid = buildCoverageGrid;
window.updateStatPills = updateStatPills;
window.openCmdModal = openCmdModal;
window.closeCmdModal = closeCmdModal;
window.showView = showView;
