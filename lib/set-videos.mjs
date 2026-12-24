import legoVideos from '../data/lego-videos.json' with { type: 'json' };

// Videos recorded on the product come first. Otherwise use the one on LEGO's own product page.
/** @param {{ set: string, videos?: object[] }} product */
export function setVideos(product) {
  if (product.videos?.length) return product.videos;
  const lego = Object.hasOwn(legoVideos, product.set) ? legoVideos[product.set] : undefined;
  if (!lego) return [];
  return [{
    kind: 'official-product',
    title: lego.video.includes('ShopperVideo') ? 'LEGO official product video' : 'LEGO official 360° view',
    sourceName: 'LEGO',
    mediaType: 'mp4',
    mediaUrl: lego.video,
    sourcePageUrl: lego.page,
  }];
}
