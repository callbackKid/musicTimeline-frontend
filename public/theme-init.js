// Runs before first paint to set data-theme and prevent a flash of the wrong theme.
(() => {
  try {
    const stored = window.localStorage.getItem('music-timeline:theme');
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    let theme = isDark ? 'dark' : 'light';
    if (stored === 'dark' || stored === 'light') {
      theme = stored;
    }
    document.documentElement.dataset.theme = theme;
  } catch {
    document.documentElement.dataset.theme = 'light';
  }
})();
