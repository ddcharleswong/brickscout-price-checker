export function createProductImageLookup(manifest, exists) {
  const images = new Map();
  for (const row of manifest) {
    const { setNumber, sourceUrl, localPath, status } = row;
    const validSource = status === 'downloaded' ||
      (status === 'local-jpg' && row.externalStatus === 'robots-disallowed' &&
        row.sourceLocalPath === `/product-images/${setNumber}.jpg`);
    if (!validSource || !/^\/product-images\/\d+(?:-[a-f0-9]+)?\.webp$/.test(localPath) ||
        !exists(localPath)) continue;

    const key = JSON.stringify([setNumber, sourceUrl]);
    if (status === 'downloaded' || !images.has(key)) images.set(key, localPath);
  }
  return (setNumber, sourceUrl) => images.get(JSON.stringify([setNumber, sourceUrl])) ?? sourceUrl;
}
