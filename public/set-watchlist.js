(() => {
  const button = document.querySelector('[data-watchlist-set]');
  const set = button?.dataset.watchlistSet;
  if (!set || !/^\d+$/.test(set)) return;

  const key = 'brickscout.watchlist';
  function read() {
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : [];
  }
  function update(saved) {
    const watched = saved.includes(set);
    button.textContent = watched ? 'Saved to watchlist' : 'Add to watchlist';
    button.setAttribute('aria-pressed', String(watched));
    button.disabled = false;
  }

  try {
    update(read());
  } catch {
    return;
  }
  button.addEventListener('click', () => {
    try {
      const saved = read();
      const next = saved.includes(set) ? saved.filter((id) => id !== set) : [...saved, set];
      localStorage.setItem(key, JSON.stringify(next));
      update(next);
    } catch {
      button.disabled = true;
    }
  });
})();
