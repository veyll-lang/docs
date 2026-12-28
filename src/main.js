import { initTheme } from './modules/theme.js';
import { initChoreography } from './modules/choreography.js';
import { initScrubber } from './modules/scrubber.js';
import { initInteractiveActs } from './modules/interactiveActs.js';
import { initDocsExplorer } from './modules/docsExplorer.js';
import { initSearchModal } from './modules/searchModal.js';
import { initPlayground } from './modules/playground.js';
import { initCustomCursor } from './modules/cursor.js';
import { initAmbientCanvas } from './modules/ambientCanvas.js';
import { copyWithMorph } from './modules/toast.js';

function initSlidingTabBars() {
  document.querySelectorAll('.tab-bar').forEach((bar) => {
    let slider = bar.querySelector('.tab-slider');
    if (!slider) {
      slider = document.createElement('span');
      slider.className = 'tab-slider';
      slider.setAttribute('aria-hidden', 'true');
      bar.prepend(slider);
    }

    const sync = () => {
      const active = bar.querySelector('.tab-pill.is-active');
      if (!active) { slider.style.opacity = '0'; return; }
      slider.style.opacity = '1';
      slider.style.width = `${active.offsetWidth}px`;
      slider.style.height = `${active.offsetHeight}px`;
      slider.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;
    };

    bar.addEventListener('click', () => requestAnimationFrame(sync));
    window.addEventListener('resize', sync, { passive: true });
    requestAnimationFrame(sync);
  });
}

if (!window.location.hash && 'scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
}

document.addEventListener('contextmenu', (e) => e.preventDefault());

document.addEventListener('keydown', (e) => {
  const key = e.key?.toUpperCase();
  const ctrlOrCmd = e.ctrlKey || e.metaKey;
  const isDevTools =
    key === 'F12' ||
    (ctrlOrCmd && e.shiftKey && (key === 'I' || key === 'J' || key === 'C')) ||
    (ctrlOrCmd && e.altKey && (key === 'I' || key === 'J' || key === 'C')) ||
    (ctrlOrCmd && key === 'U');
  if (isDevTools) e.preventDefault();
});

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initCustomCursor();
  initAmbientCanvas('hero-canvas');
  initAmbientCanvas('docs-canvas');
  initAmbientCanvas('footer-canvas');
  const { getLenis } = initChoreography();
  initScrubber(getLenis);
  initInteractiveActs();
  initPlayground();
  const { selectTrack, getParsedPages } = initDocsExplorer(getLenis);
  initSearchModal(selectTrack, getLenis, getParsedPages);
  initSlidingTabBars();

  document.querySelectorAll('.quickstart-copy, .copy-cmd-btn').forEach((btn) => {
    const label = btn.textContent;
    btn.addEventListener('click', () => {
      copyWithMorph(btn, btn.dataset.copy || '', label);
    });
  });
});
