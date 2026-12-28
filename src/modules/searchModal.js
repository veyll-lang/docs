import { CLI_COMMANDS, DOC_PAGES } from '../data/docs.js';
import { LESSONS } from './playground.js';

const SYNONYMS = {
  install: ['veylup', 'toolchain', 'setup', 'doctor'],
  setup: ['install', 'veylup', 'project', 'new'],
  debug: ['trace', 'dap', 'rewind', 'counterexample', 'step'],
  rewind: ['trace', 'dap', 'reversible', 'replay'],
  package: ['loom', 'knot', 'strand', 'weave', 'vylpkg', 'manifest'],
  pkg: ['loom', 'vylpkg', 'knot', 'strand', 'weave'],
  registry: ['loom', 'tlog', 'publish', 'add'],
  error: ['pruned', 'diagnostic', 'e010', 'counterexample', 'exit'],
  fail: ['pruned', 'violated', 'diagnostic', 'counterexample'],
  test: ['assert', 'golden', 'sweep', 'ci'],
  syntax: ['lexical', 'ebnf', 'grammar', 'types', 'operators'],
  grammar: ['ebnf', 'syntax', 'lexical', 'formal'],
  vscode: ['lsp', 'dap', 'webview', 'icons', 'extension'],
  editor: ['vscode', 'lsp', 'hover', 'inlay'],
  proof: ['constraint', 'invariant', 'smt', 'receipt', 'blake3'],
  hash: ['blake3', 'deterministic', 'replay', 'tlog'],
  cli: ['veyl', 'veylc', 'check', 'run', 'fmt', 'doctor'],
};

const CONTEXTUAL_SUGGESTIONS = {
  hero: ['state', 'NonNeg', 'veyl check', 'Loom'],
  solver: ['constraint', 'branch', 'pruning', 'counterexample'],
  core: ['scalar types', 'structs', 'operators', 'lookback'],
  cli: ['veyl check', 'veyl run', 'veylc', 'exit codes'],
  loom: ['Knot Strand Weave', 'veyl.toml', 'veyl.lock', 'loom publish'],
  trace: ['veyl-trace query', 'delta(Path)', 'SARIF', 'trace-web'],
  vscode: ['DAP reverse-step', 'TimelineDag', '12 file icons', 'LSP'],
  spec: ['EBNF grammar', 'determinism', 'BLAKE3', 'SMT translation'],
  tutorial: ['First State', 'Standing Constraint', 'Escrow', 'Quorum'],
  docs: ['Formal Spec', 'Double-Entry Ledger', 'veyl.toml', 'Replay'],
};

const FALLBACK_CHIPS = ['constraint', 'branch', 'veyl check', 'Loom', 'veyl-trace', 'EBNF'];
const RECENT_KEY = 'veyll_recent_searches';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightText(text, tokens) {
  const safe = escapeHtml(text);
  if (!tokens.length) return safe;
  const escaped = tokens
    .filter((t) => t.length >= 2)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!escaped.length) return safe;
  const re = new RegExp(`(${escaped.join('|')})`, 'gi');
  return safe.replace(re, '<mark>$1</mark>');
}

export function initSearchModal(onSelectTrack, getLenis, getParsedPages) {
  const modal = document.getElementById('search-modal');
  const dialog = modal?.querySelector('.search-dialog');
  const trigger = document.getElementById('search-trigger');
  const closeBtn = document.getElementById('search-close');
  const clearBtn = document.getElementById('search-clear');
  const input = document.getElementById('search-input');
  const filterBar = document.getElementById('search-filter-bar');
  const countEl = document.getElementById('search-count');
  const suggestionsEl = document.getElementById('search-suggestions');
  const resultsList = document.getElementById('search-results');
  const railTrack = document.getElementById('search-rail-track');
  const railThumb = document.getElementById('search-rail-thumb');
  const footerCtx = document.getElementById('search-footer-context');

  if (!modal || !input || !resultsList) return;

  const parsed = getParsedPages ? getParsedPages() : DOC_PAGES;

  const docItems = parsed.map((p) => ({
    kind: 'track',
    category: 'manual',
    catLabel: 'Manual',
    trackId: p.id,
    trackTitle: `Page ${p.num} · ${p.group}`,
    sectionId: null,
    title: p.title,
    body: p.excerpt || '',
    code: '',
  }));

  const lessonItems = LESSONS.map((l) => ({
    kind: 'anchor',
    category: 'lesson',
    catLabel: 'Lesson',
    target: '#act-tutorial',
    lessonId: l.id,
    title: `Lesson ${l.num} · ${l.title}`,
    trackTitle: `Act IX · ${l.group} (${l.cmd})`,
    body: l.summary,
    code: l.code,
  }));

  const actItems = [
    { kind: 'anchor', category: 'act', catLabel: 'Act II', target: '#act-scrolly', title: 'Act II · Time as a Dimension (NonNeg)', trackTitle: 'Solver Scrollytelling', body: 'Balance(t) constraint NonNeg branch settle', code: '' },
    { kind: 'anchor', category: 'act', catLabel: 'Act III', target: '#act-lang', title: 'Act III · .vyl Language Reference', trackTitle: 'Declarations, Types & Rules', body: 'ledger.vyl consensus.vyl pendulum.vyl', code: '' },
    ...CLI_COMMANDS.map((c) => ({
      kind: 'anchor',
      category: 'cli',
      catLabel: 'CLI',
      target: '#act-cli',
      title: c.cmd,
      trackTitle: 'Act IV · veyl CLI',
      body: c.desc,
      code: c.replay,
    })),
    { kind: 'anchor', category: 'act', catLabel: 'Act V', target: '#act-loom', title: 'Act V · Veyll Loom Registry', trackTitle: 'Knot, Strand, Weave', body: 'veyl.toml loom-resolver .vylpkg veyl.lock loom-tlog', code: '' },
    { kind: 'anchor', category: 'act', catLabel: 'Act VI', target: '#act-trace', title: 'Act VI · Veyll Trace Debugger', trackTitle: 'Mini-Timeline Scrubber & Query', body: 'between changed(Path) delta(Path) sarif junit trace-web', code: '' },
    { kind: 'anchor', category: 'act', catLabel: 'Act VII', target: '#act-vscode', title: 'Act VII · Veyll for VS Code', trackTitle: 'veyll-lang.veyll · LSP, DAP & 12 Icons', body: 'TimelineDagPanel ProofInspectorPanel', code: '' },
    { kind: 'anchor', category: 'act', catLabel: 'Act VIII', target: '#act-spec', title: 'Act VIII · Guarantees & Trust', trackTitle: 'Determinism & TLog', body: 'BTreeMap BTreeSet Ed25519 OIDC META/proofs.json', code: '' },
  ];

  const index = [...actItems, ...docItems, ...lessonItems];
  let activeFilter = 'all';
  let selectedIdx = 0;
  let currentMatches = index.slice(0, 14);
  let activeTokens = [];

  function getActiveNavKey() {
    const activePill = document.querySelector('.hud-nav-pill.is-active');
    return activePill?.dataset?.nav || 'hero';
  }

  function loadRecentSearches() {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      const parsedRecent = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsedRecent) ? parsedRecent.slice(0, 4) : [];
    } catch {
      return [];
    }
  }

  function saveRecentSearch(term) {
    const clean = term.trim();
    if (clean.length < 2) return;
    try {
      const next = [clean, ...loadRecentSearches().filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 4);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      return;
    }
  }

  function updateRailThumb() {
    if (!resultsList || !railThumb || !railTrack) return;
    const maxScroll = Math.max(1, resultsList.scrollHeight - resultsList.clientHeight);
    if (resultsList.scrollHeight <= resultsList.clientHeight + 1) {
      railThumb.style.opacity = '0';
      return;
    }
    railThumb.style.opacity = '1';
    const trackH = Math.max(1, railTrack.clientHeight);
    const ratio = resultsList.scrollTop / maxScroll;
    const thumbH = Math.max(24, (resultsList.clientHeight / resultsList.scrollHeight) * trackH);
    railThumb.style.height = `${thumbH}px`;
    railThumb.style.transform = `translateY(${ratio * (trackH - thumbH)}px)`;
  }

  function renderSuggestions(query) {
    if (!suggestionsEl) return;
    const q = query.trim();
    if (q) {
      suggestionsEl.hidden = true;
      return;
    }
    suggestionsEl.hidden = false;
    const recent = loadRecentSearches();
    const ctxKey = getActiveNavKey();
    const contextual = CONTEXTUAL_SUGGESTIONS[ctxKey] || CONTEXTUAL_SUGGESTIONS.hero;
    const chips = [
      ...recent.map((qText) => ({ label: `↺ ${qText}`, query: qText })),
      ...contextual
        .filter((c) => !recent.some((r) => r.toLowerCase() === c.toLowerCase()))
        .map((qText) => ({ label: qText, query: qText })),
    ].slice(0, 6);

    suggestionsEl.innerHTML = `
      <span class="search-suggestions-label">Suggested</span>
      ${chips.map((c) => `<button type="button" class="search-chip" data-suggest="${escapeHtml(c.query)}">${escapeHtml(c.label)}</button>`).join('')}
    `;
  }

  function scoreItem(item, rawTokens, expandedTokens, ctxKey) {
    if (!rawTokens.length) {
      let base = item.category === 'act' ? 12 : item.category === 'manual' ? 6 : 4;
      if (ctxKey === 'cli' && item.category === 'cli') base += 20;
      if (ctxKey === 'tutorial' && item.category === 'lesson') base += 20;
      if (ctxKey === 'docs' && item.category === 'manual') base += 15;
      return base;
    }

    const titleLow = item.title.toLowerCase();
    const subLow = item.trackTitle.toLowerCase();
    const bodyLow = item.body.toLowerCase();
    const codeLow = item.code.toLowerCase();

    let score = 0;
    for (const tok of rawTokens) {
      let tokenHit = false;
      if (titleLow === tok) { score += 120; tokenHit = true; }
      else if (titleLow.startsWith(tok)) { score += 75; tokenHit = true; }
      else if (titleLow.includes(tok)) { score += 45; tokenHit = true; }
      if (subLow.includes(tok)) { score += 24; tokenHit = true; }
      if (bodyLow.includes(tok)) { score += 14; tokenHit = true; }
      if (codeLow.includes(tok)) { score += 12; tokenHit = true; }

      if (!tokenHit) {
        const syns = expandedTokens.get(tok) || [];
        for (const s of syns) {
          if (titleLow.includes(s)) score += 22;
          else if (subLow.includes(s) || bodyLow.includes(s) || codeLow.includes(s)) score += 10;
        }
      }
    }

    const matchedAllDirect = rawTokens.every(
      (t) =>
        titleLow.includes(t) ||
        subLow.includes(t) ||
        bodyLow.includes(t) ||
        codeLow.includes(t) ||
        (expandedTokens.get(t) || []).some((s) => titleLow.includes(s) || subLow.includes(s) || bodyLow.includes(s))
    );
    if (!matchedAllDirect) return 0;
    return score;
  }

  function renderResults(query) {
    const q = query.trim().toLowerCase();
    if (clearBtn) clearBtn.hidden = q.length === 0;
    renderSuggestions(query);

    const rawTokens = q ? q.split(/\s+/).filter(Boolean) : [];
    const expandedTokens = new Map();
    const highlightTerms = [...rawTokens];
    for (const tok of rawTokens) {
      const syns = SYNONYMS[tok] || [];
      expandedTokens.set(tok, syns);
      highlightTerms.push(...syns);
    }
    activeTokens = highlightTerms;

    const ctxKey = getActiveNavKey();
    const pool = activeFilter === 'all' ? index : index.filter((item) => item.category === activeFilter);

    const scored = pool
      .map((item) => ({ item, score: scoreItem(item, rawTokens, expandedTokens, ctxKey) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);

    const limit = rawTokens.length ? 30 : 18;
    currentMatches = scored.slice(0, limit).map((e) => e.item);
    selectedIdx = 0;

    if (countEl) {
      countEl.textContent = rawTokens.length
        ? `${scored.length} match${scored.length === 1 ? '' : 'es'}`
        : `${pool.length} indexed`;
    }
    if (footerCtx) {
      footerCtx.textContent = activeFilter === 'all' ? `${docItems.length} pages · ${lessonItems.length} lessons` : `${pool.length} in ${activeFilter}`;
    }

    if (currentMatches.length === 0) {
      resultsList.innerHTML = `
        <li class="search-empty">
          <span>✕ No exact matches for "${escapeHtml(query.trim())}"</span>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;">
            ${FALLBACK_CHIPS.map((c) => `<button type="button" class="search-chip" data-suggest="${c}">${c}</button>`).join('')}
          </div>
        </li>`;
      resultsList.scrollTop = 0;
      requestAnimationFrame(updateRailThumb);
      return;
    }

    resultsList.innerHTML = currentMatches
      .map((item, idx) => {
        const titleHtml = highlightText(item.title, activeTokens);
        const snippetSource = item.body ? item.body.slice(0, 110) : '';
        const snippetHtml = snippetSource ? `<div class="search-result-snippet">${highlightText(snippetSource, activeTokens)}</div>` : '';
        return `
        <li>
          <button type="button" class="search-result-item ${idx === 0 ? 'is-selected' : ''}" data-idx="${idx}" role="option" aria-selected="${idx === 0}">
            <div class="search-result-main">
              <div class="search-result-title">${titleHtml}</div>
              <div class="search-result-sub">${escapeHtml(item.trackTitle)}</div>
              ${snippetHtml}
            </div>
            <div class="search-result-badges">
              <span class="badge badge-indigo">${escapeHtml(item.catLabel)}</span>
              <span class="badge badge-valid">● Jump</span>
            </div>
          </button>
        </li>`;
      })
      .join('');

    resultsList.scrollTop = 0;
    requestAnimationFrame(updateRailThumb);
  }

  function openModal() {
    modal.hidden = false;
    document.documentElement.classList.add('is-modal-open');
    document.body.classList.add('is-modal-open');
    getLenis?.()?.stop();
    input.value = '';
    renderResults('');
    requestAnimationFrame(() => input.focus());
  }

  function closeModal() {
    modal.hidden = true;
    document.documentElement.classList.remove('is-modal-open');
    document.body.classList.remove('is-modal-open');
    getLenis?.()?.start();
    trigger?.focus();
  }

  function selectItem(item) {
    if (input.value.trim()) saveRecentSearch(input.value.trim());
    closeModal();
    if (item.kind === 'track') {
      onSelectTrack(item.trackId, item.sectionId);
    } else {
      const target = document.querySelector(item.target);
      const lenis = getLenis?.();
      if (lenis && target) lenis.scrollTo(target, { duration: 0.9, offset: -72 });
      else target?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }

  function updateSelected() {
    const items = resultsList.querySelectorAll('.search-result-item');
    items.forEach((el, idx) => {
      const isSel = idx === selectedIdx;
      el.classList.toggle('is-selected', isSel);
      el.setAttribute('aria-selected', isSel ? 'true' : 'false');
      if (isSel) el.scrollIntoView({ block: 'nearest' });
    });
    requestAnimationFrame(updateRailThumb);
  }

  trigger?.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', closeModal);
  clearBtn?.addEventListener('click', () => {
    input.value = '';
    renderResults('');
    input.focus();
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  modal.addEventListener(
    'wheel',
    (e) => {
      if (modal.hidden) return;
      const insideResults = Boolean(e.target.closest('#search-results'));
      if (!insideResults) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const atTop = resultsList.scrollTop <= 0 && e.deltaY < 0;
      const atBottom = resultsList.scrollTop + resultsList.clientHeight >= resultsList.scrollHeight - 1 && e.deltaY > 0;
      if (resultsList.scrollHeight <= resultsList.clientHeight || atTop || atBottom) {
        e.preventDefault();
      }
      e.stopPropagation();
    },
    { passive: false }
  );

  resultsList.addEventListener('scroll', updateRailThumb, { passive: true });
  window.addEventListener('resize', () => {
    if (!modal.hidden) updateRailThumb();
  }, { passive: true });

  if (railTrack) {
    let dragging = false;
    const scrubResults = (clientY) => {
      const rect = railTrack.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(1, rect.height)));
      const maxScroll = Math.max(0, resultsList.scrollHeight - resultsList.clientHeight);
      resultsList.scrollTop = ratio * maxScroll;
    };
    railTrack.addEventListener('pointerdown', (e) => {
      dragging = true;
      railTrack.classList.add('is-dragging');
      railTrack.setPointerCapture(e.pointerId);
      scrubResults(e.clientY);
    });
    railTrack.addEventListener('pointermove', (e) => {
      if (dragging) scrubResults(e.clientY);
    });
    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      railTrack.classList.remove('is-dragging');
      railTrack.releasePointerCapture(e.pointerId);
    };
    railTrack.addEventListener('pointerup', endDrag);
    railTrack.addEventListener('pointercancel', endDrag);
  }

  filterBar?.addEventListener('click', (e) => {
    const pill = e.target.closest('.search-filter-pill');
    if (!pill) return;
    activeFilter = pill.dataset.filter || 'all';
    filterBar.querySelectorAll('.search-filter-pill').forEach((p) => {
      const active = p === pill;
      p.classList.toggle('is-active', active);
      p.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    renderResults(input.value);
    input.focus();
  });

  modal.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-suggest]');
    if (!chip) return;
    input.value = chip.dataset.suggest || '';
    renderResults(input.value);
    input.focus();
  });

  input.addEventListener('input', () => renderResults(input.value));

  resultsList.addEventListener('click', (e) => {
    const btn = e.target.closest('.search-result-item');
    if (btn && currentMatches[Number(btn.dataset.idx)]) {
      selectItem(currentMatches[Number(btn.dataset.idx)]);
    }
  });

  document.addEventListener('keydown', (e) => {
    const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
    if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !isInput && modal.hidden)) {
      e.preventDefault();
      if (modal.hidden) openModal();
      else closeModal();
      return;
    }

    if (modal.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
    } else if (e.key === 'Tab' && dialog) {
      const focusables = Array.from(dialog.querySelectorAll('button:not([hidden]), input:not([hidden])'));
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    } else if (e.key === 'ArrowDown' && currentMatches.length > 0) {
      e.preventDefault();
      selectedIdx = (selectedIdx + 1) % currentMatches.length;
      updateSelected();
    } else if (e.key === 'ArrowUp' && currentMatches.length > 0) {
      e.preventDefault();
      selectedIdx = (selectedIdx - 1 + currentMatches.length) % currentMatches.length;
      updateSelected();
    } else if (e.key === 'Enter' && currentMatches[selectedIdx]) {
      e.preventDefault();
      selectItem(currentMatches[selectedIdx]);
    }
  });
}
