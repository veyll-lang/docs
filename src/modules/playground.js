import { parseFrontmatter } from '../data/docs.js';
import { renderMarkdown } from './markdown.js';
import { copyWithMorph } from './toast.js';

const lessonModules = import.meta.glob('../lessons/*.md', { query: '?raw', import: 'default', eager: true });

export const LESSONS = Object.entries(lessonModules)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([filePath, raw], idx) => {
    const file = filePath.split('/').pop();
    const num = String(idx + 1).padStart(2, '0');
    const { meta, body } = parseFrontmatter(raw);
    const codeMatch = body.match(/```vyl\n([\s\S]*?)\n```/);
    const prose = body.replace(/```vyl\n[\s\S]*?\n```/, '').trim();
    return {
      id: `lesson-${num}`,
      num,
      file,
      title: meta.title || `Lesson ${num}`,
      group: meta.group || 'Foundations',
      cmd: meta.cmd || 'veyl check',
      level: meta.level || 'Beginner',
      duration: meta.duration || '4 min',
      hint: meta.hint || '',
      summary: meta.summary || '',
      prose,
      code: codeMatch ? codeMatch[1].trim() : '',
    };
  });

export const LESSON_GROUPS = ['All', ...new Set(LESSONS.map((l) => l.group))];

export function ansiToHtml(raw) {
  const escaped = String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const SGR_CLASSES = {
    '1': 'ansi-bold',
    '2': 'ansi-dim',
    '31': 'ansi-red',
    '32': 'ansi-green',
    '33': 'ansi-amber',
    '34': 'ansi-blue',
    '36': 'ansi-cyan',
    '37': 'ansi-white',
    '90': 'ansi-dim',
  };

  let openSpan = false;
  let activeClasses = new Set();

  const out = escaped.replace(/(?:\x1b)?\[([0-9;]*)m/g, (_, codesStr) => {
    const codes = codesStr ? codesStr.split(';') : ['0'];
    let changed = false;

    for (const c of codes) {
      if (c === '0' || c === '') {
        if (activeClasses.size > 0) { activeClasses.clear(); changed = true; }
      } else if (SGR_CLASSES[c]) {
        activeClasses.add(SGR_CLASSES[c]);
        changed = true;
      }
    }

    if (!changed) return '';
    let prefix = openSpan ? '</span>' : '';
    openSpan = false;
    if (activeClasses.size > 0) {
      openSpan = true;
      prefix += `<span class="${Array.from(activeClasses).join(' ')}">`;
    }
    return prefix;
  });

  return openSpan ? `${out}</span>` : out;
}

let playgroundApi = null;
let apiBase = '';
const REMOTE_RUNNER_URL = (import.meta.env.VITE_VEYL_RUNNER_URL || 'https://veyll-runner.onrender.com').replace(/\/$/, '');

async function probeRunner(base, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${base}/api/veyl/health`, { signal: controller.signal });
    if (res.ok) {
      const data = await res.json();
      if (data.connected) {
        apiBase = base;
        return data;
      }
    }
  } catch {

  } finally {
    clearTimeout(timer);
  }
  return null;
}

async function detectRunner() {
  const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  const candidates = isLocalHost
    ? [{ base: '', timeout: 2500 }, { base: 'http://127.0.0.1:4174', timeout: 2500 }, { base: REMOTE_RUNNER_URL, timeout: 15000 }]
    : [{ base: REMOTE_RUNNER_URL, timeout: 15000 }];

  for (const { base, timeout } of candidates) {
    const health = await probeRunner(base, timeout);
    if (health) return health;
  }
  return null;
}

export function loadIntoPlayground(code, getLenis) {
  if (!playgroundApi) return;
  playgroundApi.setCode(code);
  const el = document.getElementById('act-tutorial');
  const lenis = getLenis?.();
  if (lenis && el) lenis.scrollTo(el, { duration: 0.9, offset: -72 });
  else el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function flipFilterContainer(container, renderFn) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !container) {
    renderFn();
    return;
  }
  const firstRects = new Map();
  Array.from(container.children).forEach((el) => {
    const key = el.dataset.flipKey;
    if (key) firstRects.set(key, el.getBoundingClientRect());
  });

  renderFn();

  Array.from(container.children).forEach((el) => {
    const key = el.dataset.flipKey;
    const first = firstRects.get(key);
    const last = el.getBoundingClientRect();
    if (first) {
      const dx = first.left - last.left;
      const dy = first.top - last.top;
      if (dx || dy) {
        el.animate(
          [{ transform: `translate3d(${dx}px, ${dy}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
          { duration: 240, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
        );
      }
    } else {
      el.animate(
        [{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'scale(1)' }],
        { duration: 220, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
      );
    }
  });
}

export function initPlayground() {
  const tutorialSection = document.getElementById('act-tutorial');
  const groupBar = document.getElementById('lesson-group-tabs');
  const lessonsEl = document.getElementById('tutorial-lessons');
  const railThumb = document.getElementById('lesson-rail-thumb');
  const railCounter = document.getElementById('lesson-rail-counter');
  const activeProseEl = document.getElementById('lesson-active-prose');
  const prevBtn = document.getElementById('lesson-prev-btn');
  const nextBtn = document.getElementById('lesson-next-btn');
  const editor = document.getElementById('playground-editor');
  const termHistory = document.getElementById('term-history');
  const termInput = document.getElementById('term-input');
  const quickBar = document.getElementById('term-quick-bar');
  const runBtn = document.getElementById('playground-run');
  const resetBtn = document.getElementById('playground-reset');
  const copyBtn = document.getElementById('playground-copy');
  const statusBadge = document.getElementById('playground-status');

  if (!editor || !termHistory || LESSONS.length === 0) return;

  if (tutorialSection) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tutorialSection.classList.add('is-expanded');
    } else {
      const expandObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => tutorialSection.classList.toggle('is-expanded', entry.isIntersecting));
        },
        { rootMargin: '-12% 0px -12% 0px', threshold: 0.02 }
      );
      expandObs.observe(tutorialSection);
    }
  }

  let activeGroup = 'All';
  let activeLessonId = LESSONS[0].id;
  let completedSet = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem('veyll_completed_lessons') || '[]');
    if (Array.isArray(saved)) completedSet = new Set(saved);
  } catch {}
  let runnerOnline = false;
  const cmdHistory = [];
  let histCursor = -1;

  if (groupBar) {
    groupBar.innerHTML = LESSON_GROUPS.map(
      (g, i) => `<button type="button" class="tab-pill ${i === 0 ? 'is-active' : ''}" data-lesson-group="${g}">${g}</button>`
    ).join('');
  }

  function updateRailThumb() {
    if (!lessonsEl || !railThumb) return;
    const maxScroll = Math.max(1, lessonsEl.scrollHeight - lessonsEl.clientHeight);
    if (lessonsEl.scrollHeight <= lessonsEl.clientHeight) {
      railThumb.style.opacity = '0';
      return;
    }
    railThumb.style.opacity = '1';
    const ratio = lessonsEl.scrollTop / maxScroll;
    const thumbH = Math.max(24, (lessonsEl.clientHeight / lessonsEl.scrollHeight) * lessonsEl.clientHeight);
    railThumb.style.height = `${thumbH}px`;
    railThumb.style.transform = `translateY(${ratio * (lessonsEl.clientHeight - thumbH)}px)`;
  }

  function keepScrollInside(el) {
    if (!el) return;
    el.addEventListener('wheel', (e) => {
      if (el.scrollHeight <= el.clientHeight) return;
      const atTop = el.scrollTop <= 0 && e.deltaY < 0;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1 && e.deltaY > 0;
      if (!atTop && !atBottom) e.stopPropagation();
    }, { passive: true });
  }

  keepScrollInside(lessonsEl);
  keepScrollInside(termHistory);
  lessonsEl?.addEventListener('scroll', updateRailThumb, { passive: true });
  window.addEventListener('resize', updateRailThumb, { passive: true });

  function renderLessonGrid() {
    if (!lessonsEl) return;
    const list = activeGroup === 'All' ? LESSONS : LESSONS.filter((l) => l.group === activeGroup);
    flipFilterContainer(lessonsEl, () => {
      lessonsEl.innerHTML = list
        .map(
          (l) => `
          <button type="button" class="glass-panel tutorial-lesson-card ${l.id === activeLessonId ? 'is-active' : ''}" data-lesson-id="${l.id}" data-flip-key="${l.id}">
            <div class="tutorial-step-num tabular">${l.num} · ${l.cmd}${completedSet.has(l.id) ? ' · ●' : ''}</div>
            <div class="tutorial-step-title">${l.title}</div>
          </button>`
        )
        .join('');
    });
    requestAnimationFrame(updateRailThumb);
  }

  function appendEntry(cmdText, bodyText, isError = false, meta = '') {
    const entry = document.createElement('div');
    entry.className = 'term-entry';

    const header = document.createElement('div');
    header.className = 'term-cmd-line';
    header.innerHTML = `<span class="ansi-amber">veyll@local:~/playground $</span> <span>${cmdText.replace(/</g, '&lt;')}</span>${meta ? `<span class="term-meta">${meta}</span>` : ''}`;

    const pre = document.createElement('pre');
    pre.className = `term-out ${isError ? 'is-error' : ''}`;
    pre.innerHTML = ansiToHtml(bodyText);

    entry.appendChild(header);
    entry.appendChild(pre);
    termHistory.appendChild(entry);
    termHistory.scrollTop = termHistory.scrollHeight;
  }

  function markLessonDone(id) {
    if (!id || completedSet.has(id)) return;
    completedSet.add(id);
    try {
      localStorage.setItem('veyll_completed_lessons', JSON.stringify([...completedSet]));
    } catch {}
    renderLessonGrid();
  }

  async function execCommand(rawCmd) {
    const cmd = rawCmd.trim();
    if (!cmd) return;
    markLessonDone(activeLessonId);

    if (cmd === 'clear') { termHistory.innerHTML = ''; return; }
    if (cmd === 'help') {
      appendEntry(
        cmd,
        `veyl-sh — Veyll Interactive Shell:\n  veyl check | run | trace | test | fmt | doctor | explain E001\n  veylc emit-ir | emit-mir | emit-smt2\n  clear | help`
      );
      return;
    }

    if (!runnerOnline) {
      const health = await detectRunner();
      runnerOnline = Boolean(health?.connected);
      updateStatusBadge(health);
      if (!runnerOnline) {
        appendEntry(cmd, 'Runner offline. Start `npm run dev` or `npm run runner` to execute veyl/veylc commands.', true);
        return;
      }
    }

    try {
      const res = await fetch(`${apiBase}/api/veyl/exec`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: editor.value, command: cmd }),
      });
      const data = await res.json();
      const combined = [data.stdout, data.stderr].filter(Boolean).join('\n').trim() || `(exit ${data.exitCode})`;
      appendEntry(data.command || cmd, combined, !data.ok, `${data.durationMs}ms · exit ${data.exitCode}`);
    } catch (err) {
      appendEntry(cmd, `Connection error: ${err.message}`, true);
    }
  }

  function updateStatusBadge(health) {
    if (!statusBadge) return;
    if (health?.connected) {
      statusBadge.textContent = `● ${health.version || 'veyl 1.0.1'}`;
      statusBadge.className = 'badge badge-valid';
    } else {
      statusBadge.textContent = '✕ runner offline';
      statusBadge.className = 'badge badge-pruned';
    }
  }

  function loadLesson(id, runImmediately = false) {
    const idx = LESSONS.findIndex((l) => l.id === id);
    const lesson = LESSONS[idx >= 0 ? idx : 0];
    activeLessonId = lesson.id;
    editor.value = lesson.code;

    if (railCounter) railCounter.textContent = `${lesson.num} / ${LESSONS.length}`;
    if (activeProseEl) {
      const renderedGuide = renderMarkdown(lesson.prose || lesson.summary);
      const isDone = completedSet.has(lesson.id);
      activeProseEl.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:8px;">
          <span class="badge badge-indigo tabular">${lesson.num} / ${LESSONS.length}</span>
          <span class="badge badge-amber">${lesson.group}</span>
          <span class="badge badge-branch">${lesson.level} · ${lesson.duration}</span>
          ${isDone ? '<span class="badge badge-valid">● Completed</span>' : ''}
          <strong style="font-family:var(--font-display);font-size:1.05rem;">${lesson.title}</strong>
        </div>
        <div class="md-content">${renderedGuide.html}</div>
        ${
          lesson.hint
            ? `<div style="margin-top:10px;"><button type="button" class="btn-secondary" id="lesson-hint-toggle" style="font-size:0.74rem;padding:4px 10px;">Show Hint</button><div id="lesson-hint-body" hidden style="margin-top:8px;padding:10px 12px;border-radius:var(--radius-sm);border:1px solid var(--border-hairline);background:var(--bg-surface);font-size:0.84rem;color:var(--text-secondary);">${lesson.hint}</div></div>`
            : ''
        }
      `;
      const hintToggle = document.getElementById('lesson-hint-toggle');
      const hintBody = document.getElementById('lesson-hint-body');
      hintToggle?.addEventListener('click', () => {
        if (!hintBody) return;
        const willShow = hintBody.hidden;
        hintBody.hidden = !willShow;
        hintToggle.textContent = willShow ? 'Hide Hint' : 'Show Hint';
      });
    }
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx >= LESSONS.length - 1;

    lessonsEl?.querySelectorAll('.tutorial-lesson-card').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.lessonId === activeLessonId);
    });
    if (runImmediately) execCommand(lesson.cmd);
  }

  groupBar?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lesson-group]');
    if (!btn) return;
    activeGroup = btn.dataset.lessonGroup;
    groupBar.querySelectorAll('.tab-pill').forEach((b) => b.classList.toggle('is-active', b.dataset.lessonGroup === activeGroup));
    renderLessonGrid();
  });

  lessonsEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lesson-id]');
    if (btn) loadLesson(btn.dataset.lessonId, true);
  });

  prevBtn?.addEventListener('click', () => {
    const idx = LESSONS.findIndex((l) => l.id === activeLessonId);
    if (idx > 0) loadLesson(LESSONS[idx - 1].id, true);
  });
  nextBtn?.addEventListener('click', () => {
    const idx = LESSONS.findIndex((l) => l.id === activeLessonId);
    if (idx < LESSONS.length - 1) loadLesson(LESSONS[idx + 1].id, true);
  });

  quickBar?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-term-cmd]');
    if (btn) execCommand(btn.dataset.termCmd);
  });

  runBtn?.addEventListener('click', () => {
    runBtn.classList.remove('is-running');
    void runBtn.offsetWidth;
    runBtn.classList.add('is-running');
    setTimeout(() => runBtn.classList.remove('is-running'), 340);
    const lesson = LESSONS.find((l) => l.id === activeLessonId);
    execCommand(lesson?.cmd || 'veyl check');
  });

  resetBtn?.addEventListener('click', () => {
    resetBtn.classList.remove('is-spinning');
    void resetBtn.offsetWidth;
    resetBtn.classList.add('is-spinning');
    setTimeout(() => resetBtn.classList.remove('is-spinning'), 430);
    loadLesson(activeLessonId, false);
  });
  copyBtn?.addEventListener('click', () => copyWithMorph(copyBtn, editor.value));

  termInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = termInput.value.trim();
      if (!val) return;
      cmdHistory.unshift(val);
      histCursor = -1;
      termInput.value = '';
      execCommand(val);
    } else if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
      e.preventDefault();
      histCursor = Math.min(cmdHistory.length - 1, histCursor + 1);
      termInput.value = cmdHistory[histCursor];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      histCursor = Math.max(-1, histCursor - 1);
      termInput.value = histCursor === -1 ? '' : cmdHistory[histCursor];
    }
  });

  editor.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      execCommand('veyl check');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      editor.value = `${editor.value.slice(0, start)}  ${editor.value.slice(end)}`;
      editor.selectionStart = editor.selectionEnd = start + 2;
    }
  });

  playgroundApi = {
    setCode(code) {
      editor.value = code;
      execCommand('veyl check');
    },
  };

  renderLessonGrid();
  loadLesson(activeLessonId, false);

  detectRunner().then((health) => {
    runnerOnline = Boolean(health?.connected);
    updateStatusBadge(health);
    if (runnerOnline) execCommand('veyl check');
    else appendEntry('veyl --version', `Runner (${REMOTE_RUNNER_URL}) is waking up or unavailable. Click Run to retry, or run \`npm run dev\` locally.`, true);
  });
}
