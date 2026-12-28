import { CLI_COMMANDS, DOC_PAGES } from '../data/docs.js';
import { LESSONS } from './playground.js';

export function initSearchModal(onSelectTrack, getLenis, getParsedPages) {
  const modal = document.getElementById('search-modal');
  const trigger = document.getElementById('search-trigger');
  const closeBtn = document.getElementById('search-close');
  const input = document.getElementById('search-input');
  const resultsList = document.getElementById('search-results');

  if (!modal || !input || !resultsList) return;

  const parsed = getParsedPages ? getParsedPages() : DOC_PAGES;

  const docItems = parsed.map((p) => ({
    kind: 'track',
    trackId: p.id,
    trackTitle: `Page ${p.num} · ${p.group}`,
    sectionId: null,
    title: p.title,
    body: p.excerpt || '',
    code: '',
  }));

  const lessonItems = LESSONS.map((l) => ({
    kind: 'anchor',
    target: '#act-tutorial',
    title: `Lesson ${l.num} · ${l.title}`,
    trackTitle: `Act IX · ${l.group} (${l.cmd})`,
    body: l.summary,
    code: l.code,
  }));

  const actItems = [
    { kind: 'anchor', target: '#act-scrolly', title: 'Act II · Time as a Dimension (NonNeg)', trackTitle: 'Solver Scrollytelling', body: 'Balance(t) constraint NonNeg branch settle', code: '' },
    { kind: 'anchor', target: '#act-lang', title: 'Act III · .vyl Language Reference', trackTitle: 'Declarations, Types & Rules', body: 'ledger.vyl consensus.vyl pendulum.vyl', code: '' },
    ...CLI_COMMANDS.map((c) => ({
      kind: 'anchor',
      target: '#act-cli',
      title: c.cmd,
      trackTitle: 'Act IV · veyl CLI',
      body: c.desc,
      code: c.replay,
    })),
    { kind: 'anchor', target: '#act-loom', title: 'Act V · Veyll Loom Registry', trackTitle: 'Knot, Strand, Weave', body: 'veyl.toml loom-resolver .vylpkg veyl.lock loom-tlog', code: '' },
    { kind: 'anchor', target: '#act-trace', title: 'Act VI · Veyll Trace Debugger', trackTitle: 'Mini-Timeline Scrubber & Query', body: 'between changed(Path) delta(Path) sarif junit trace-web', code: '' },
    { kind: 'anchor', target: '#act-vscode', title: 'Act VII · Veyll for VS Code', trackTitle: 'veyll-lang.veyll · LSP, DAP & 12 Icons', body: 'TimelineDagPanel ProofInspectorPanel', code: '' },
    { kind: 'anchor', target: '#act-spec', title: 'Act VIII · Guarantees & Trust', trackTitle: 'Determinism & TLog', body: 'BTreeMap BTreeSet Ed25519 OIDC META/proofs.json', code: '' },
  ];

  const index = [...actItems, ...docItems, ...lessonItems];
  let selectedIdx = 0;
  let currentMatches = index.slice(0, 14);

  function openModal() {
    modal.hidden = false;
    input.value = '';
    renderResults('');
    requestAnimationFrame(() => input.focus());
  }

  function closeModal() {
    modal.hidden = true;
    trigger?.focus();
  }

  function renderResults(query) {
    const q = query.trim().toLowerCase();
    currentMatches = !q
      ? index.slice(0, 14)
      : index
          .filter(
            (item) =>
              item.title.toLowerCase().includes(q) ||
              item.trackTitle.toLowerCase().includes(q) ||
              item.body.toLowerCase().includes(q) ||
              item.code.toLowerCase().includes(q)
          )
          .slice(0, 20);

    selectedIdx = 0;
    if (currentMatches.length === 0) {
      resultsList.innerHTML = `<li class="search-empty">✕ No matching pages, lessons, or CLI commands</li>`;
      return;
    }

    resultsList.innerHTML = currentMatches
      .map(
        (item, idx) => `
        <li>
          <button type="button" class="search-result-item ${idx === 0 ? 'is-selected' : ''}" data-idx="${idx}">
            <div>
              <div class="search-result-title">${item.title}</div>
              <div class="search-result-sub">${item.trackTitle}</div>
            </div>
            <span class="badge badge-valid">● Jump</span>
          </button>
        </li>`
      )
      .join('');
  }

  function selectItem(item) {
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

  trigger?.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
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

  function updateSelected() {
    resultsList.querySelectorAll('.search-result-item').forEach((el, idx) => {
      el.classList.toggle('is-selected', idx === selectedIdx);
    });
  }
}
