export function normalizeCategoryQuery(query, keepHan = false) {
  return query.normalize('NFKD').toLowerCase().trim()
    .replace(/^lego[\s\p{P}\p{S}]+/u, '')
    .replace(keepHan ? /[^a-z0-9\p{Script=Han}]/gu : /[^a-z0-9]/g, '');
}

export function matchesCategoryQuery(terms, query) {
  const key = normalizeCategoryQuery(query, true);
  return terms.some((term) => term.includes(key));
}

export function initializeCategorySearch(form) {
  const list = document.getElementById(form.getAttribute('aria-controls'));
  const input = form.querySelector('input');
  const status = form.querySelector('[role="status"]');
  const entries = [...list.children];
  function filter() {
    const matches = entries.filter((entry) => {
      entry.hidden = !matchesCategoryQuery(entry.dataset.categoryTerms.split(' '), input.value);
      return !entry.hidden;
    });
    status.textContent = matches.length ? '' : 'No categories match.';
    return matches[0]?.querySelector('a');
  }
  input.addEventListener('input', filter);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    filter()?.click();
  });
  filter();
  form.hidden = false;
}
