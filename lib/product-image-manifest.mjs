function imageKey(setNumber, sourceUrl) {
  return JSON.stringify([setNumber, sourceUrl || null]);
}

export function createProductImageLookup(manifest, exists) {
  const images = new Map();
  const replacements = new Map();
  for (const row of manifest) {
    const { setNumber, sourceUrl, localPath, status } = row;
    const validSource = status === 'downloaded' ||
      (status === 'local-jpg' && (sourceUrl === null || row.externalStatus === 'robots-disallowed') &&
        row.sourceLocalPath === `/product-images/${setNumber}.jpg`);
    const fileSet = /^\/product-images\/(\d+)(?:-[a-f0-9]+)?\.webp$/.exec(localPath)?.[1];
    if (!validSource || !fileSet || fileSet !== setNumber || !exists(localPath)) continue;

    if (status === 'downloaded' && row.replacesMissingOrRemote === true) {
      replacements.set(setNumber, localPath);
      continue;
    }

    const key = imageKey(setNumber, sourceUrl);
    if (status === 'downloaded' || !images.has(key)) images.set(key, localPath);
  }
  return (setNumber, sourceUrl) => {
    const exact = images.get(imageKey(setNumber, sourceUrl));
    if (exact) return exact;
    if (!sourceUrl || /^https?:\/\//i.test(sourceUrl)) {
      return replacements.get(setNumber) ?? sourceUrl;
    }
    return sourceUrl;
  };
}
