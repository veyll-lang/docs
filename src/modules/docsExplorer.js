import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DOC_GROUPS, DOC_PAGES, loadDocPageMarkdown } from '../data/docs.js';
import { renderMarkdown } from './markdown.js';
import { loadIntoPlayground } from './playground.js';
import { copyWithMorph } from './toast.js';

export function initDocsExplorer(getLenis) {
  const docsSection = document.getElementById('act-docs');
  const footerEl = document.getElementById('act-footer');
  const sidebarScrollEl = document.getElementById('docs-sidebar-scroll');
  const docsRailTrack = document.getElementById('docs-rail-track');
  const docsRailThumb = document.getElementById('docs-rail-thumb');
  const treeEl = document.getElementById('docs-tree');
  const proseEl = document.getElementById('docs-prose');
  const tocEl = document.getElementById('docs-toc-list');

  if (!docsSection || !treeEl || !proseEl || !tocEl || DOC_PAGES.length === 0) {
    return { selectTrack: () => {}, getParsedPages: () => [] };
  }

  const parsedPages = DOC_PAGES.map((page) => ({ ...page, html: null, headings: [] }));
  let renderSeq = 0;

  let activeIdx = 0;
  let openGroup = parsedPages[0].group;
  let tocObserver = null;
  let wheelAccum = 0;
  let isTransitioning = false;
  let decayTimer = null;
  const THRESHOLD = 140;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    docsSection.classList.add('is-expanded');
  } else {
    const expandObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => docsSection.classList.toggle('is-expanded', entry.isIntersecting));
      },
      { rootMargin: '-12% 0px -12% 0px', threshold: 0.02 }
    );
    expandObserver.observe(docsSection);
  }

  function snapToTopOfProse(targetEl = proseEl) {
    const lenis = getLenis?.();
    const y = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - 84);
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    window.scrollTo(0, y);
  }

  function smoothScrollToEl(el) {
    if (!el) return;
    const lenis = getLenis?.();
    if (lenis) lenis.scrollTo(el, { duration: 0.7, offset: -84 });
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderSidebar() {
    const activeId = parsedPages[activeIdx].id;
    treeEl.innerHTML = DOC_GROUPS.map(({ group, pages }) => {
      const hasActive = pages.some((p) => p.id === activeId);
      const isOpen = openGroup === group;
      return `
        <li class="docs-group ${hasActive ? 'has-active' : ''}">
          <button type="button" class="docs-group-btn ${hasActive ? 'is-active' : ''}" data-group="${group}" aria-expanded="${isOpen}">
            <span>${group}</span>
            <span class="tabular" style="font-size:0.72rem;color:var(--text-muted);">${isOpen ? '▾' : '▸'}</span>
          </button>
          ${
            isOpen
              ? `<ul class="docs-sublist">${pages
                  .map(
                    (p) => `
                  <li>
                    <a href="#${p.id}" class="docs-page-link ${p.id === activeId ? 'is-active' : ''}" data-page-id="${p.id}">
                      <span class="docs-page-num tabular">${p.num}</span>
                      <span>${p.title}</span>
                    </a>
                  </li>`
                  )
                  .join('')}</ul>`
              : ''
          }
        </li>`;
    }).join('');

    const sidebar = sidebarScrollEl || treeEl.parentElement;
    const activeLink = treeEl.querySelector(`.docs-page-link[data-page-id="${activeId}"]`);
    if (sidebar && activeLink) {
      const linkTop = activeLink.offsetTop;
      const linkBottom = linkTop + activeLink.offsetHeight;
      if (linkTop < sidebar.scrollTop) {
        sidebar.scrollTop = Math.max(0, linkTop - 12);
      } else if (linkBottom > sidebar.scrollTop + sidebar.clientHeight) {
        sidebar.scrollTop = linkBottom - sidebar.clientHeight + 12;
      }
    }
    requestAnimationFrame(updateDocsRailThumb);
  }

  function updateDocsRailThumb() {
    if (!sidebarScrollEl || !docsRailThumb || !docsRailTrack) return;
    const maxScroll = Math.max(1, sidebarScrollEl.scrollHeight - sidebarScrollEl.clientHeight);
    if (sidebarScrollEl.scrollHeight <= sidebarScrollEl.clientHeight + 1) {
      docsRailThumb.style.opacity = '0';
      return;
    }
    docsRailThumb.style.opacity = '1';
    const trackH = Math.max(1, docsRailTrack.clientHeight);
    const ratio = sidebarScrollEl.scrollTop / maxScroll;
    const thumbH = Math.max(24, (sidebarScrollEl.clientHeight / sidebarScrollEl.scrollHeight) * trackH);
    docsRailThumb.style.height = `${thumbH}px`;
    docsRailThumb.style.transform = `translateY(${ratio * (trackH - thumbH)}px)`;
  }

  if (sidebarScrollEl) {
    sidebarScrollEl.addEventListener('scroll', updateDocsRailThumb, { passive: true });
    sidebarScrollEl.addEventListener('wheel', (e) => {
      if (sidebarScrollEl.scrollHeight <= sidebarScrollEl.clientHeight) return;
      const atTop = sidebarScrollEl.scrollTop <= 0 && e.deltaY < 0;
      const atBottom = sidebarScrollEl.scrollTop + sidebarScrollEl.clientHeight >= sidebarScrollEl.scrollHeight - 1 && e.deltaY > 0;
      if (!atTop && !atBottom) {
        e.stopPropagation();
      }
    }, { passive: true });
  }
  window.addEventListener('resize', updateDocsRailThumb, { passive: true });

  if (docsRailTrack && sidebarScrollEl) {
    let draggingRail = false;
    const scrubSidebar = (clientY) => {
      const rect = docsRailTrack.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(1, rect.height)));
      const maxScroll = Math.max(0, sidebarScrollEl.scrollHeight - sidebarScrollEl.clientHeight);
      sidebarScrollEl.scrollTop = ratio * maxScroll;
    };
    docsRailTrack.addEventListener('pointerdown', (e) => {
      draggingRail = true;
      docsRailTrack.classList.add('is-dragging');
      docsRailTrack.setPointerCapture(e.pointerId);
      scrubSidebar(e.clientY);
    });
    docsRailTrack.addEventListener('pointermove', (e) => {
      if (draggingRail) scrubSidebar(e.clientY);
    });
    const endDrag = (e) => {
      if (!draggingRail) return;
      draggingRail = false;
      docsRailTrack.classList.remove('is-dragging');
      docsRailTrack.releasePointerCapture(e.pointerId);
    };
    docsRailTrack.addEventListener('pointerup', endDrag);
    docsRailTrack.addEventListener('pointercancel', endDrag);
  }

  function setTurnProgress(ratio) {
    const fill = document.getElementById('docs-turn-fill');
    if (fill) fill.style.transform = `scaleX(${Math.max(0, Math.min(1, ratio))})`;
  }

  async function renderPage(pageId, { scrollToTop = false, headingId = null, dir = 1, syncHash = true } = {}) {
    const seq = ++renderSeq;
    const idx = parsedPages.findIndex((p) => p.id === pageId);
    activeIdx = idx >= 0 ? idx : 0;
    docsSection.dataset.pageIdx = String(activeIdx);
    docsSection.dataset.pageTotal = String(parsedPages.length);
    const page = parsedPages[activeIdx];
    openGroup = page.group;
    renderSidebar();

    if (!page.html) {
      const md = await loadDocPageMarkdown(page.file);
      if (seq !== renderSeq) return;
      const rendered = renderMarkdown(md);
      page.html = rendered.html;
      page.headings = rendered.headings;
    }

    if (syncHash && window.location.hash !== `#doc/${page.id}`) {
      history.replaceState(null, '', `#doc/${page.id}`);
    }

    if (activeIdx + 1 < parsedPages.length) {
      loadDocPageMarkdown(parsedPages[activeIdx + 1].file);
    }

    const prev = activeIdx > 0 ? parsedPages[activeIdx - 1] : null;
    const next = activeIdx < parsedPages.length - 1 ? parsedPages[activeIdx + 1] : null;

    proseEl.innerHTML = `
      <article class="doc-page" id="${page.id}" style="border-bottom:none;margin-bottom:0;padding-bottom:8px;">
        <div class="doc-page-meta tabular">
          <span class="badge badge-indigo">Page ${page.num} / ${String(parsedPages.length).padStart(3, '0')}</span>
          <span>${page.group}</span>
        </div>
        <div class="md-content">${page.html}</div>
        <div class="docs-pager">
          ${prev ? `<button type="button" class="btn-secondary docs-pager-btn" data-pager-id="${prev.id}" aria-label="Previous: ${prev.num} · ${prev.title}"><span class="docs-pager-label">← ${prev.num} · ${prev.title}</span><svg class="docs-pager-chevron" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><polygon points="10.5,2.5 4.5,8 10.5,13.5" /></svg></button>` : '<span></span>'}
          ${next ? `<button type="button" class="btn-secondary docs-pager-btn" data-pager-id="${next.id}" aria-label="Next: ${next.num} · ${next.title}"><span class="docs-pager-label">${next.num} · ${next.title} →</span><svg class="docs-pager-chevron" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><polygon points="5.5,2.5 11.5,8 5.5,13.5" /></svg></button>` : '<span></span>'}
        </div>
        ${
          next
            ? `<div class="docs-scroll-hint">Keep scrolling ↓ for Page ${next.num} · ${next.title}</div>
               <div class="docs-turn-bar" aria-hidden="true"><div class="docs-turn-fill" id="docs-turn-fill"></div></div>`
            : ''
        }
      </article>
    `;

    tocEl.innerHTML =
      page.headings
        .map(
          (h, i) =>
            `<li><a class="docs-toc-link ${i === 0 ? 'is-active' : ''}" href="#${h.id}" data-toc-id="${h.id}" style="padding-left:${h.level === 3 ? '10px' : '0'};">${h.text}</a></li>`
        )
        .join('') || '<li class="docs-toc-link">Overview</li>';

    proseEl.querySelectorAll('.md-copy-btn').forEach((btn) => {
      btn.addEventListener('click', () => copyWithMorph(btn, decodeURIComponent(btn.dataset.copyCode || '')));
    });
    proseEl.querySelectorAll('.md-try-btn').forEach((btn) => {
      btn.addEventListener('click', () => loadIntoPlayground(decodeURIComponent(btn.dataset.tryCode || ''), getLenis));
    });
    proseEl.querySelectorAll('[data-pager-id]').forEach((btn) => {
      btn.addEventListener('click', () => transitionToPage(btn.dataset.pagerId, 1));
    });

    tocEl.querySelectorAll('.docs-toc-link[data-toc-id]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        smoothScrollToEl(document.getElementById(link.dataset.tocId));
      });
    });

    bindTocScrollSpy();
    if (footerEl) footerEl.hidden = activeIdx < parsedPages.length - 1;
    ScrollTrigger.refresh();

    if (headingId) {
      snapToTopOfProse(document.getElementById(headingId) || proseEl);
    } else if (scrollToTop) {
      snapToTopOfProse(proseEl);
    }

    if (!prefersReduced) {
      proseEl.firstElementChild?.animate(
        [
          { opacity: 0, transform: `translateY(${dir * 18}px)` },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 260, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
      );
    }
  }

  function transitionToPage(pageId, dir = 1) {
    if (isTransitioning) return;
    if (prefersReduced || !proseEl.firstElementChild) {
      renderPage(pageId, { scrollToTop: true, dir });
      return;
    }
    isTransitioning = true;
    const anim = proseEl.firstElementChild.animate(
      [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: `translateY(${dir * -14}px)` },
      ],
      { duration: 150, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
    );
    anim.onfinish = () => {
      renderPage(pageId, { scrollToTop: true, dir });
      isTransitioning = false;
    };
  }

  function bindTocScrollSpy() {
    if (tocObserver) tocObserver.disconnect();
    const headingEls = proseEl.querySelectorAll('.md-heading[id]');
    const tocLinks = tocEl.querySelectorAll('.docs-toc-link');

    tocObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          tocLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.tocId === id));
        });
      },
      { rootMargin: '-20% 0px -65% 0px' }
    );
    headingEls.forEach((el) => tocObserver.observe(el));
  }

  window.addEventListener(
    'wheel',
    (e) => {
      if (isTransitioning) { e.preventDefault(); e.stopImmediatePropagation(); return; }

      const proseRect = proseEl.getBoundingClientRect();
      const inProse =
        proseRect.top <= window.innerHeight * 0.65 &&
        proseRect.bottom >= window.innerHeight * 0.25;
      if (!inProse) { wheelAccum = 0; setTurnProgress(0); return; }

      const atBottom = proseRect.bottom <= window.innerHeight + 24;
      const atTop = proseRect.top >= 48 && proseRect.top <= window.innerHeight * 0.35;
      const canTurnDown = e.deltaY > 0 && atBottom && activeIdx < parsedPages.length - 1;
      const canTurnUp = e.deltaY < 0 && atTop && activeIdx > 0;

      if (!canTurnDown && !canTurnUp) {
        wheelAccum = 0;
        setTurnProgress(0);
        return;
      }

      e.preventDefault();
      e.stopImmediatePropagation();

      wheelAccum += Math.abs(e.deltaY);
      setTurnProgress(canTurnDown ? wheelAccum / THRESHOLD : 0);

      clearTimeout(decayTimer);
      decayTimer = setTimeout(() => {
        wheelAccum = 0;
        setTurnProgress(0);
      }, 320);

      if (wheelAccum >= THRESHOLD) {
        wheelAccum = 0;
        setTurnProgress(1);
        if (canTurnDown) {
          transitionToPage(parsedPages[activeIdx + 1].id, 1);
        } else if (canTurnUp) {
          transitionToPage(parsedPages[activeIdx - 1].id, -1);
        }
      }
    },
    { passive: false, capture: true }
  );

  let touchStartY = null;
  const TOUCH_THRESHOLD = 72;

  window.addEventListener(
    'touchstart',
    (e) => {
      if (isTransitioning || e.touches.length !== 1) return;
      const proseRect = proseEl.getBoundingClientRect();
      const inProse =
        proseRect.top <= window.innerHeight * 0.65 &&
        proseRect.bottom >= window.innerHeight * 0.25;
      touchStartY = inProse ? e.touches[0].clientY : null;
    },
    { passive: true }
  );

  window.addEventListener(
    'touchmove',
    (e) => {
      if (isTransitioning || touchStartY === null || e.touches.length !== 1) return;
      const deltaY = touchStartY - e.touches[0].clientY;
      const proseRect = proseEl.getBoundingClientRect();
      const atBottom = proseRect.bottom <= window.innerHeight + 28;
      const atTop = proseRect.top >= 48 && proseRect.top <= window.innerHeight * 0.45;
      const canTurnDown = deltaY > 0 && atBottom && activeIdx < parsedPages.length - 1;
      const canTurnUp = deltaY < 0 && atTop && activeIdx > 0;

      if (!canTurnDown && !canTurnUp) return;

      setTurnProgress(canTurnDown ? Math.min(1, Math.abs(deltaY) / TOUCH_THRESHOLD) : 0);
      if (Math.abs(deltaY) >= TOUCH_THRESHOLD) {
        touchStartY = null;
        setTurnProgress(1);
        if (canTurnDown) {
          transitionToPage(parsedPages[activeIdx + 1].id, 1);
        } else if (canTurnUp) {
          transitionToPage(parsedPages[activeIdx - 1].id, -1);
        }
      }
    },
    { passive: true }
  );

  window.addEventListener('touchend', () => {
    touchStartY = null;
    if (!isTransitioning) setTurnProgress(0);
  }, { passive: true });

  treeEl.addEventListener('click', (e) => {
    const groupBtn = e.target.closest('.docs-group-btn');
    if (groupBtn) {
      const g = groupBtn.dataset.group;
      openGroup = openGroup === g ? '' : g;
      renderSidebar();
      return;
    }

    const pageLink = e.target.closest('.docs-page-link');
    if (pageLink) {
      e.preventDefault();
      transitionToPage(pageLink.dataset.pageId, 1);
    }
  });

  const initialHash = window.location.hash.startsWith('#doc/') ? window.location.hash.slice(5) : null;
  const startPage = initialHash && parsedPages.some((p) => p.id === initialHash) ? initialHash : parsedPages[0].id;
  renderPage(startPage, { syncHash: false });

  return {
    selectTrack(pageId, headingId = null) {
      renderPage(pageId, { scrollToTop: true, headingId });
    },
    getParsedPages() {
      return parsedPages;
    },
  };
}
