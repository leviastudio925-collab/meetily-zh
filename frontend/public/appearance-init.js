// Run before the body is parsed so the first paint uses the saved theme.
(() => {
  const root = document.documentElement;
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem('meetily.appearance.v1'));
  } catch {
    // Use the system theme if storage is unavailable or malformed.
  }
  const mode = saved?.mode === 'light' || saved?.mode === 'dark' ? saved.mode : 'system';
  root.dataset.appearanceMode = mode;
  root.classList.toggle('dark', mode === 'dark' || (mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches));
  if (typeof saved?.tint === 'string' && /^#[0-9a-f]{6}$/i.test(saved.tint)) {
    root.style.setProperty('--appearance-tint', saved.tint);
  }
})();
