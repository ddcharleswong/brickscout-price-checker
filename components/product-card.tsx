import { useState, type ComponentProps, type CSSProperties } from 'react';
import { ChevronDown, Heart, ShieldCheck } from 'lucide-react';
import type { PriceOffer, Product } from '@/app/catalogue-types';
import { localWebp } from '@/lib/local-product-images';
import { recordedFact, recordedRelease } from '@/lib/set-metadata';
import { setPath } from '@/app/set-path';
import { assetVersion } from '@/app/catalogue-config';
import exchangeRates from '@/data/exchange-rates.json';
import { cheapestOffer, sortOffersByPrice } from '@/lib/cheapest-offer';
import { productPrices } from '@/lib/catalogue-price-observations';
import type { PriceRecord } from '@/lib/price-types';
import { formatOfferPrice, formatPrice } from '@/lib/format-price';
import { isSellerPriceUrl, isSourceUrl } from '@/lib/source-url';

export const qualityClass = (q: string) =>
  q.includes('Official')
    ? 'official'
    : q.includes('Cross')
      ? 'cross'
      : q.includes('Mock')
        ? 'mock'
        : q.includes('only')
          ? 'retailer-only'
          : 'retailer';

export function imageSource(image?: string | null) {
  return image?.startsWith('/product-images/') && image.endsWith('.webp')
    ? image + assetVersion
    : image || undefined;
}

type CardImage = { primary?: string; fallback?: string };

export function ProductArt({ product, image }: { product: Product; image?: CardImage }) {
  const jpg = `/product-images/${product.set}.jpg`;
  const fallbackImage = imageSource(localWebp(jpg)) ?? jpg;
  const primaryImage = image ? image.primary : imageSource(product.image) ?? fallbackImage;
  const [failure, setFailure] = useState<{
    primaryImage: string;
    fallbackImage: string;
    src: string;
  } | null>(null);
  const failedSrc =
    failure && failure.primaryImage === primaryImage && failure.fallbackImage === fallbackImage
      ? failure.src
      : null;
  const src = failedSrc === primaryImage ? fallbackImage : primaryImage;
  const imageUnavailable = !src || (!image && product.image === null) || failedSrc === fallbackImage;
  const handleImageError = () => {
    if (primaryImage && src) setFailure({ primaryImage, fallbackImage, src });
  };

  return (
    <div
      className="product-art"
      style={{ '--theme': product.color } as CSSProperties}
    >
      {!imageUnavailable && (
        // oxlint-disable-next-line next/no-img-element -- Shared with the static generator and uses pre-sized assets.
        <img
          key={src}
          src={src}
          alt={`${product.name} product set`}
          style={image?.fallback ? { backgroundImage: `url("${image.fallback}")` } : undefined}
          width={400}
          height={400}
          loading="lazy"
          ref={image ? undefined : (element) => {
            if (element?.complete && element.naturalWidth === 0) handleImageError();
          }}
          onError={image ? undefined : handleImageError}
        />
      )}
      <span className="photo-set">#{product.set}</span>
      {imageUnavailable && (
        <span className="missing-art" aria-label="Product image unavailable">
          Image unavailable
        </span>
      )}
    </div>
  );
}
function carousellListingId(url: string) {
  if (!isSellerPriceUrl(url)) return undefined;
  const { hostname, pathname } = new URL(url);
  if (!/(^|\.)carousell\.com(\.hk)?$/.test(hostname)) return undefined;
  return pathname.match(/^\/p\/(?:[^/]+-)?(\d+)\/?$/)?.[1];
}

const cardPrices = new WeakMap<Product, ReturnType<typeof computeCardPrices>>();
function getCardPrices(p: Product) {
  const cached = cardPrices.get(p);
  if (cached) return cached;
  const prices = computeCardPrices(p);
  cardPrices.set(p, prices);
  return prices;
}
function computeCardPrices(p: Product) {
  const prices = productPrices(p);
  const cheapest = cheapestOffer(prices, exchangeRates.rates);
  const announcedRrp = prices.find((row) => row.sourceType === 'official-rrp' && row.announcedLaunch);
  const featured = cheapest?.offer ?? announcedRrp;
  const offers = productOffers(p, deduplicatePrices(prices, featured));
  return { offers, cheapest, featured };
}

export function deduplicatePrices(prices: PriceRecord[], winner?: PriceRecord) {
  const winningListing = winner && carousellListingId(winner.sellerUrl);
  const uniquePrices = new Map<string, PriceRecord>();
  for (const row of prices) {
    const listing = carousellListingId(row.sellerUrl);
    if (row === winner || (listing && listing === winningListing)) continue;
    const key = listing
      ? JSON.stringify(['Carousell', listing])
      : JSON.stringify([row.seller, row.marketId, row.sellerUrl]);
    const previous = uniquePrices.get(key);
    if (!previous || row.checkedDate >= previous.checkedDate) {
      uniquePrices.set(key, row);
    }
  }
  return [...uniquePrices.values()];
}

export function cardPriceSortValue(p: Product) {
  return getCardPrices(p).cheapest?.amountGbp ?? Infinity;
}

type CardActions =
  | { image: CardImage }
  | { watched: boolean; onWatch: () => void; detailsProduct?: Product | null };

export function ProductCard({
  p,
  heading: Heading = 'h3',
  officialProductPage = false,
  ...actions
}: { p: Product; heading?: 'h2' | 'h3'; officialProductPage?: boolean } & CardActions) {
  const { offers, featured } = getCardPrices(p);
  const gift = p.status === 'Gift with purchase';
  const detailsProduct = 'image' in actions || actions.detailsProduct === undefined ? p : actions.detailsProduct;
  const detailsPath = detailsProduct && setPath(detailsProduct);
  const visibleOfferCount = featured ? 2 : 3;
  const hiddenOffers = offers.slice(visibleOfferCount);
  const image = 'image' in actions ? actions.image
    : officialProductPage ? { primary: imageSource(p.image) } : undefined;
  return (
    <article className="product-card">
      <div className="product-media">
        {detailsPath ? (
          <a className="card-image-link" href={detailsPath} aria-label={`View ${p.name}`}>
            <ProductArt product={p} image={image} />
          </a>
        ) : <ProductArt product={p} image={image} />}
        <span className={`quality ${qualityClass(p.quality)}`}>
          <ShieldCheck size={11} />
          {p.quality}
        </span>
        {Boolean(p.discount) && <em>−{p.discount}%</em>}
      </div>
      <div className="product-content">
        <div className="set-meta">
          <span>{p.theme}</span>
          <b>#{p.set}</b>
        </div>
        <Heading className="card-title">{p.name}</Heading>
        <CardSpecs product={p} />
        <div className="price-block">
          {featured ? (
            <div className="price-benchmark">
              <SourceLink href={featured.sellerUrl} target="_blank" rel="noreferrer">
                <strong>{formatPrice(featured.amount, featured.currency)}</strong>
                <small>{featured.marketId} · {featured.seller}</small>
              </SourceLink>
            </div>
          ) : !gift && !offers.length ? (
            <strong>Price unavailable</strong>
          ) : null}
          {!gift && (
            <>
              <ProductOfferList offers={offers.slice(0, visibleOfferCount)} />
              {hiddenOffers.length > 0 && (
                <details className="more-prices">
                  <summary>
                    <ChevronDown size={16} aria-hidden="true" />
                    More prices ({hiddenOffers.length})
                  </summary>
                  <ProductOfferList offers={hiddenOffers} />
                </details>
              )}
            </>
          )}
        </div>
        {officialProductPage && (
          <a className="data-source-link" href={p.source} target="_blank" rel="noreferrer">LEGO UK product page</a>
        )}
        <div className="card-actions">
          {detailsPath && (
            <a className="card-details-link" href={detailsPath}>
              {gift ? 'Details' : 'Compare prices'}
            </a>
          )}
          {'onWatch' in actions && (
            <button
              className={actions.watched ? 'watched' : ''}
              onClick={actions.onWatch}
              aria-label={actions.watched ? 'Remove from watchlist' : 'Add to watchlist'}
            >
              <Heart size={16} fill={actions.watched ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
function CardSpecs({ product: p }: { product: Product }) {
  const specs = [
    [p.pieces?.toLocaleString('en-GB'), 'pieces'],
    [recordedFact(p.age), 'age'],
    [recordedRelease(p.release), 'release'],
  ].filter(([value]) => value);
  if (!specs.length) return null;
  return (
    <div className="specs">
      {specs.map(([value, label]) => <span key={label}>{value}<small>{label}</small></span>)}
    </div>
  );
}

export function RelatedSetCard({ p, image }: { p: Product; image: CardImage }) {
  const { featured } = getCardPrices(p);
  return (
    <article className="product-card related-set-card">
      <a className="related-set-link" href={setPath(p)} aria-labelledby={`related-set-${p.set}`}>
        <div className="product-media">
          <ProductArt product={p} image={image} />
        </div>
        <div className="product-content">
          <h3 className="card-title" id={`related-set-${p.set}`}>{p.name}</h3>
          <CardSpecs product={p} />
          {featured && (
            <div className="related-set-price">
              <strong>{formatPrice(featured.amount, featured.currency)}</strong>
              <small>{featured.marketId} · {featured.seller}</small>
            </div>
          )}
        </div>
      </a>
    </article>
  );
}

export function productOffers(p: Product, prices = productPrices(p)): PriceOffer[] {
  // Preserve the previous display order for offers without usable rates.
  const displayPrices = prices
    .filter((r) => isSellerPriceUrl(r.sellerUrl))
    .sort(
      (a, b) =>
        ['UK', 'HK', 'TW'].indexOf(a.marketId) -
          ['UK', 'HK', 'TW'].indexOf(b.marketId) || a.amount - b.amount,
    );
  return sortOffersByPrice(displayPrices, exchangeRates.rates).map((r) => ({
    retailer: r.seller,
    country: r.marketId as PriceOffer['country'],
    currency: r.currency as PriceOffer['currency'],
    price: r.amount,
    url: r.sellerUrl,
    checked: r.checkedDate || undefined,
    availability: r.availability,
    condition: r.condition,
    sourceType: r.sourceType,
    announcedLaunch: r.announcedLaunch,
  }));
}
function ProductOfferList({ offers }: { offers: PriceOffer[] }) {
  if (!offers.length) return null;
  return (
    <div className="price-offers">
      {offers.map((offer, index) => (
        <SourceLink
          className="price-offer"
          key={`${offer.country}-${offer.retailer}-${offer.price}-${index}`}
          href={offer.url}
          target="_blank"
          rel="noreferrer"
        >
          <span>{offer.country} · {offer.retailer}</span>
          <strong>{formatOfferPrice(offer.price, offer.currency)}</strong>
        </SourceLink>
      ))}
    </div>
  );
}
export function SourceLink({ href, children, ...props }: ComponentProps<'a'>) {
  return isSourceUrl(href) ? <a href={href} {...props}>{children}</a> : null;
}
