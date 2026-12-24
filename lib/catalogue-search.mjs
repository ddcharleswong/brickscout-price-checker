function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

function compact(text) {
  return text.replace(/[^\p{L}\p{N}]/gu, '');
}

/** @param {string} query */
export function catalogueQueryMatcher(query) {
  // People often type the brand first: “lego mona lisa”.
  const normalizedQuery = normalize(query.trim()).replace(/^lego\s+(?=\S)/, '');
  const compactQuery = compact(normalizedQuery);
  // Keep compact matches within a field and avoid joining separate numbers.
  const canMatchCompact = /\p{L}/u.test(compactQuery);

  /** @param {{ set: string, name: string, theme: string }} product */
  return (product) => {
    if (!normalizedQuery) return true;

    const fields = [product.set, product.name, product.theme].map(normalize);
    if (fields.join(' ').includes(normalizedQuery)) return true;

    return canMatchCompact &&
      fields.some((field) => compact(field).includes(compactQuery));
  };
}
