const STORAGE_KEY = 'veyll-docs-theme';

export function initTheme() {
  const root = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');
  const toggleLabel = document.getElementById('theme-toggle-label');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const saved = localStorage.getItem(STORAGE_KEY);
  const initialTheme = saved === 'light' || saved === 'dark' ? saved : 'dark';
  applyTheme(initialTheme);

  toggleBtn?.addEventListener('click', (e) => {
    const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'dark' ? 'light' : 'dark';

    if (prefersReduced || !document.startViewTransition) {
      applyTheme(next);
      localStorage.setItem(STORAGE_KEY, next);
      return;
    }

    const rect = toggleBtn.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2;
    const y = e.clientY || rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      applyTheme(next);
      localStorage.setItem(STORAGE_KEY, next);
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 380,
          easing: 'cubic-bezier(0.2, 0, 0, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    }).catch(() => {});
  });

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (toggleLabel) toggleLabel.textContent = theme === 'dark' ? 'Light' : 'Dark';
    if (toggleBtn) toggleBtn.setAttribute('aria-pressed', String(theme === 'light'));
  }
}
