import {
  LANG_REF_TABS,
  LANG_EXAMPLES,
  CLI_COMMANDS,
  LOOM_TABS,
  TRACE_FRAMES,
  TRACE_FEATURE_TABS,
  VSCODE_FILES,
  VSCODE_PANES,
} from '../data/docs.js';
import { copyWithMorph, highlightSyntax } from './toast.js';
import { flipFilterContainer } from './playground.js';

export function initInteractiveActs() {

  const cycleCmd = document.getElementById('hero-cycle-cmd');
  const cycleStatus = document.getElementById('hero-cycle-status');
  const cycles = [
    { cmd: 'veyl check --timeline=all ledger.vyl', badge: '● VERIFIED', cls: 'badge badge-valid' },
    { cmd: 'loom add @veyll/ledger@1.4.2', badge: '● TLOG #48192', cls: 'badge badge-valid' },
    { cmd: 'veyl-trace rewind --to=t=08 run.vyltrace', badge: '▲ REPLAYING', cls: 'badge badge-branch' },
  ];
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (cycleCmd && cycleStatus) {
    if (prefersReduced) {
      cycleCmd.textContent = cycles[0].cmd;
      cycleStatus.textContent = cycles[0].badge;
      cycleStatus.className = cycles[0].cls;
    } else {
      let cycleIdx = 0;
      let charIdx = cycles[0].cmd.length;

      function typeNext() {
        const entry = cycles[cycleIdx];
        if (charIdx < entry.cmd.length) {
          charIdx += 1;
          cycleCmd.textContent = entry.cmd.slice(0, charIdx);
          setTimeout(typeNext, 34 + Math.random() * 14);
        } else {
          cycleStatus.textContent = entry.badge;
          cycleStatus.className = entry.cls;
          setTimeout(backspaceCurrent, 1850);
        }
      }

      function backspaceCurrent() {
        cycleStatus.classList.add('is-hidden');
        if (charIdx > 0) {
          charIdx -= 1;
          cycleCmd.textContent = cycles[cycleIdx].cmd.slice(0, charIdx);
          setTimeout(backspaceCurrent, 18);
        } else {
          cycleIdx = (cycleIdx + 1) % cycles.length;
          setTimeout(typeNext, 260);
        }
      }

      setTimeout(backspaceCurrent, 1400);
    }
  }

  const langRefTabs = document.getElementById('lang-ref-tabs');
  const langRefBody = document.getElementById('lang-ref-body');
  const langRefCode = document.getElementById('lang-ref-code');
  const langRefCopy = document.getElementById('lang-ref-copy');
  let activeLangTab = 'declarations';

  function renderLangRef(key) {
    activeLangTab = key;
    const item = LANG_REF_TABS[key];
    if (!item || !langRefBody || !langRefCode) return;
    langRefBody.innerHTML = item.body;
    langRefCode.innerHTML = highlightSyntax(item.code, 'vyl');
    langRefTabs?.querySelectorAll('.tab-pill').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.langTab === key);
    });
  }
  langRefTabs?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lang-tab]');
    if (btn) renderLangRef(btn.dataset.langTab);
  });
  langRefCopy?.addEventListener('click', () => copyWithMorph(langRefCopy, LANG_REF_TABS[activeLangTab].code));
  renderLangRef('declarations');

  const exTabs = document.getElementById('lang-ex-tabs');
  const exViews = document.getElementById('lang-ex-views');
  const exCode = document.getElementById('lang-ex-code');
  const exCopy = document.getElementById('lang-ex-copy');
  let activeEx = 'ledger';
  let activeExView = 'code';

  function renderExample() {
    const ex = LANG_EXAMPLES[activeEx];
    if (!ex || !exCode) return;
    if (activeExView === 'code') exCode.innerHTML = highlightSyntax(ex.code, 'vyl');
    else exCode.textContent = ex[activeExView];
    exTabs?.querySelectorAll('.tab-pill').forEach((b) => b.classList.toggle('is-active', b.dataset.ex === activeEx));
    exViews?.querySelectorAll('.code-tab').forEach((b) => b.classList.toggle('is-active', b.dataset.view === activeExView));
  }
  exTabs?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ex]');
    if (btn) { activeEx = btn.dataset.ex; renderExample(); }
  });
  exViews?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-view]');
    if (btn) { activeExView = btn.dataset.view; renderExample(); }
  });
  exCopy?.addEventListener('click', () => copyWithMorph(exCopy, LANG_EXAMPLES[activeEx][activeExView]));
  renderExample();

  const cliFilter = document.getElementById('cli-filter-tabs');
  const cliMatrix = document.getElementById('cli-matrix');
  const cliReplay = document.getElementById('cli-replay-output');
  const cliReplayCopy = document.getElementById('cli-replay-copy');
  let activeCliCat = 'all';
  let activeReplayText = CLI_COMMANDS[1].replay;

  function setReplayLines(text) {
    if (!cliReplay) return;
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    cliReplay.innerHTML = text
      .split('\n')
      .map((line) => `<span class="replay-line">${esc(line)}</span>`)
      .join('');
  }

  function renderCli() {
    if (!cliMatrix) return;
    const list = activeCliCat === 'all' ? CLI_COMMANDS : CLI_COMMANDS.filter((c) => c.category === activeCliCat);
    flipFilterContainer(cliMatrix, () => {
      cliMatrix.innerHTML = list
        .map(
          (c) => `
        <article class="glass-panel magnetic-card cli-card" data-cli-id="${c.id}" data-flip-key="${c.id}">
          <div class="cli-card-cmd">$ ${c.cmd}</div>
          <p class="prose-copy">${c.desc}</p>
        </article>`
        )
        .join('');
    });
    setReplayLines(activeReplayText);
  }
  cliFilter?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cli-cat]');
    if (!btn) return;
    activeCliCat = btn.dataset.cliCat;
    cliFilter.querySelectorAll('.tab-pill').forEach((b) => b.classList.toggle('is-active', b.dataset.cliCat === activeCliCat));
    const first = activeCliCat === 'all' ? CLI_COMMANDS[1] : CLI_COMMANDS.find((c) => c.category === activeCliCat);
    if (first) activeReplayText = first.replay;
    renderCli();
  });
  cliMatrix?.addEventListener('click', (e) => {
    const card = e.target.closest('[data-cli-id]');
    if (!card) return;
    const found = CLI_COMMANDS.find((c) => c.id === card.dataset.cliId);
    if (found && cliReplay) {
      activeReplayText = found.replay;
      setReplayLines(activeReplayText);
      cliReplay.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 180, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
    }
  });
  cliReplayCopy?.addEventListener('click', () => copyWithMorph(cliReplayCopy, activeReplayText));
  renderCli();

  const loomTabs = document.getElementById('loom-tabs');
  const loomCode = document.getElementById('loom-code');
  const loomCopy = document.getElementById('loom-copy-btn');
  let activeLoom = 'cli';

  function renderLoom(key) {
    activeLoom = key;
    if (loomCode) loomCode.innerHTML = highlightSyntax(LOOM_TABS[key].code, 'toml');
    loomTabs?.querySelectorAll('.tab-pill').forEach((b) => b.classList.toggle('is-active', b.dataset.loomTab === key));
  }
  loomTabs?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-loom-tab]');
    if (btn) renderLoom(btn.dataset.loomTab);
  });
  loomCopy?.addEventListener('click', () => copyWithMorph(loomCopy, LOOM_TABS[activeLoom].code));
  renderLoom('cli');

  const traceTicksRow = document.getElementById('trace-ticks-row');
  const traceSlider = document.getElementById('trace-slider');
  const traceInspector = document.getElementById('trace-inspector');
  const traceFeatTabs = document.getElementById('trace-feature-tabs');
  const traceFeatCode = document.getElementById('trace-feature-code');
  const traceCopy = document.getElementById('trace-copy-btn');
  let activeTraceTab = 'query';

  if (traceTicksRow) {
    traceTicksRow.innerHTML = TRACE_FRAMES.map(
      (f) => `<button type="button" class="trace-tick-btn" data-trace-t="${f.tick}">t=${String(f.tick).padStart(2, '0')}</button>`
    ).join('');
  }

  let lastTraceTick = -1;
  let userDraggingTrace = false;
  let traceManualTimer = null;

  function renderTraceFrame(t) {
    const frame = TRACE_FRAMES[t] || TRACE_FRAMES[0];
    if (frame.tick === lastTraceTick && traceInspector?.children.length) return;
    const dir = frame.tick >= lastTraceTick ? 1 : -1;
    lastTraceTick = frame.tick;

    if (traceSlider) traceSlider.value = String(frame.tick);
    traceTicksRow?.querySelectorAll('.trace-tick-btn').forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.traceT) === frame.tick);
    });
    if (traceInspector) {
      traceInspector.innerHTML = `
        <div class="trace-diff-row"><div class="trace-metric-label">Tick / Hash</div><div class="tabular trace-roll">t=${String(frame.tick).padStart(2, '0')} · ${frame.hash}</div></div>
        <div class="trace-diff-row"><div class="trace-metric-label">Balance(t)</div><div class="tabular trace-roll">${frame.balance} <span style="color:var(--text-muted)">(delta ${frame.delta})</span></div></div>
        <div class="trace-diff-row"><div class="trace-metric-label">Branch</div><div class="trace-roll">${frame.branch}</div></div>
        <div class="trace-diff-row"><div class="trace-metric-label">Status</div><div class="trace-roll"><span class="badge ${frame.badgeCls}">${frame.status}</span></div></div>
        <div style="grid-column: 1 / -1; color: var(--text-secondary);">${frame.note}</div>
      `;
      if (!prefersReduced) {
        traceInspector.querySelectorAll('.trace-roll').forEach((el) => {
          el.animate(
            [
              { transform: `translateY(${dir * 6}px)`, opacity: 0.35 },
              { transform: 'translateY(0)', opacity: 1 },
            ],
            { duration: 180, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
          );
        });
      }
    }
  }
  traceTicksRow?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-trace-t]');
    if (!btn) return;
    userDraggingTrace = true;
    clearTimeout(traceManualTimer);
    traceManualTimer = setTimeout(() => { userDraggingTrace = false; }, 1600);
    renderTraceFrame(Number(btn.dataset.traceT));
  });
  traceSlider?.addEventListener('input', () => {
    userDraggingTrace = true;
    clearTimeout(traceManualTimer);
    traceManualTimer = setTimeout(() => { userDraggingTrace = false; }, 1600);
    renderTraceFrame(Number(traceSlider.value));
  });
  window.__veyllTraceScrub = (tick) => {
    if (!userDraggingTrace) renderTraceFrame(tick);
  };
  renderTraceFrame(8);

  function renderTraceFeat(key) {
    activeTraceTab = key;
    if (traceFeatCode) traceFeatCode.innerHTML = highlightSyntax(TRACE_FEATURE_TABS[key].code, 'bash');
    traceFeatTabs?.querySelectorAll('.tab-pill').forEach((b) => b.classList.toggle('is-active', b.dataset.traceTab === key));
  }
  traceFeatTabs?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-trace-tab]');
    if (btn) renderTraceFeat(btn.dataset.traceTab);
  });
  traceCopy?.addEventListener('click', () => copyWithMorph(traceCopy, TRACE_FEATURE_TABS[activeTraceTab].code));
  renderTraceFeat('query');

  const vsGrid = document.getElementById('vscode-file-grid');
  const vsCodeEl = document.getElementById('vscode-pane-code');
  if (vsGrid) {
    vsGrid.innerHTML = VSCODE_FILES.map(
      (f) => `<div class="vscode-file-chip"><span style="color:${f.color}">◆</span><span>${f.ext}</span></div>`
    ).join('');
  }
  let activeVsPane = 'editor';
  let userPickedVscode = false;
  function renderVsPane(paneKey) {
    if (paneKey === activeVsPane && vsCodeEl?.innerHTML) return;
    activeVsPane = paneKey;
    if (vsCodeEl) {
      vsCodeEl.innerHTML = paneKey === 'editor' ? highlightSyntax(VSCODE_PANES.editor, 'vyl') : VSCODE_PANES[paneKey];
      if (!prefersReduced) {
        vsCodeEl.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 180, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
      }
    }
    document.querySelectorAll('[data-vscode-pane]').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.vscodePane === paneKey);
    });
  }
  document.querySelectorAll('[data-vscode-pane]').forEach((el) => {
    el.addEventListener('click', () => {
      userPickedVscode = true;
      renderVsPane(el.dataset.vscodePane);
    });
  });
  window.__veyllVscodeScrub = (pane) => {
    if (!userPickedVscode) renderVsPane(pane);
  };
  renderVsPane('editor');
}
