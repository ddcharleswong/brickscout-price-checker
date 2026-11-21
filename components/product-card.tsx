import { useState, type ComponentProps, type CSSProperties } from 'react';
import { ExternalLink, Heart, ShieldCheck } from 'lucide-react';
import type { PriceOffer, Product } from '@/app/catalogue-types';
import { assetVersion } from '@/app/catalogue-config';
import exchangeRates from '@/data/exchange-rates.json';
import { cheapestOffer, sortOffersByPrice } from '@/lib/cheapest-offer';
import { productPrices } from '@/lib/catalogue-price-observations';
import { announcedRrpLabel, type PriceRecord } from '@/lib/price-types';
import { formatPrice } from '@/lib/format-price';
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
  const fallbackImage = `/product-images/${product.set}.jpg`;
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
  const offers = productOffers(p, deduplicatePrices(
    prices.filter((row) => row !== announcedRrp),
    cheapest?.offer,
  ));
  return { offers, cheapest, announcedRrp };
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

function cardOfferStatus(offer: PriceRecord) {
  if (offer.sourceType === 'official-rrp')
    return offer.availability || 'Official price reference';
  if (offer.sourceType === 'marketplace-ask') return 'Asking price';
  return offer.availability || 'Retailer price recorded';
}

type CardActions =
  | { detailsHref: string; image: CardImage }
  | { watched: boolean; onWatch: () => void; onOpen: () => void };

export function ProductCard({
  p,
  heading: Heading = 'h3',
  ...actions
}: { p: Product; heading?: 'h2' | 'h3' } & CardActions) {
  const { offers, cheapest, announcedRrp } = getCardPrices(p);
  const winner = cheapest?.offer;
  const gift = p.status === 'Gift with purchase';
  const checkedDate = winner?.checkedDate || announcedRrp?.checkedDate || (gift ? p.checked : undefined);
  const marketStatus = winner ? cardOfferStatus(winner) : gift
    ? p.status
    : announcedRrp ? 'Announced' : 'Price unavailable';
  return (
    <article className="product-card">
      <div className="product-media">
        <ProductArt product={p} image={'image' in actions ? actions.image : undefined} />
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
        <div className="specs">
          <span>
            {p.pieces ? p.pieces.toLocaleString('en-GB') : '—'}
            <small>pieces</small>
          </span>
          <span>
            {p.age}
            <small>age</small>
          </span>
          <span>
            {p.release}
            <small>release</small>
          </span>
        </div>
        <div className="price-block">
          {winner ? (
            <div className="price-benchmark">
              <SourceLink href={winner.sellerUrl} target="_blank" rel="noreferrer">
                <strong>{formatPrice(winner.amount, winner.currency)}</strong>
                <small>{winner.marketId} · {winner.seller}</small>
              </SourceLink>
            </div>
          ) : !gift && !announcedRrp ? (
            <strong>Price unavailable</strong>
          ) : null}
          {announcedRrp && <PriceMetric label={announcedRrpLabel} price={announcedRrp} />}
          {!gift && (!announcedRrp || offers.length > 0) && <ProductOfferList p={p} offers={offers} />}
        </div>
        <div className="card-status">
          <span
            className={
              marketStatus.includes('Coming') || marketStatus.includes('Pre')
                ? 'upcoming'
                : ''
            }
          >
            {marketStatus}
          </span>
          <small>
            {checkedDate ? `Checked ${checkedDate}` : 'Check date not recorded'}
          </small>
        </div>
        <div className="card-actions">
          {'detailsHref' in actions ? (
            <a className="card-details-link" href={actions.detailsHref}>Details</a>
          ) : (
            <>
              {!gift && <button onClick={actions.onOpen}>Compare prices</button>}
              <button onClick={actions.onOpen}>Details</button>
              <button
                className={actions.watched ? 'watched' : ''}
                onClick={actions.onWatch}
                aria-label={actions.watched ? 'Remove from watchlist' : 'Add to watchlist'}
              >
                <Heart size={16} fill={actions.watched ? 'currentColor' : 'none'} />
              </button>
            </>
          )}
        </div>
      </div>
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
export function ProductOfferList({
  p,
  offers = productOffers(p),
}: {
  p: Product;
  offers?: PriceOffer[];
}) {
  const rrp = productPrices(p).find((row) => row.sourceType === 'official-rrp');
  if (!offers.length)
    return (
      <div className="price-offers-empty">
        No additional retailer prices verified
      </div>
    );
  return (
    <div className="price-offers">
      {offers.map((o, index) => {
        const difference =
          o.sourceType !== 'official-rrp' &&
          rrp && rrp.currency === o.currency
            ? rrp.amount - o.price
            : null;
        const fmt = new Intl.NumberFormat('en-GB', {
          style: 'currency',
          currency: o.currency,
          minimumFractionDigits: o.currency === 'HKD' ? 0 : 2,
          maximumFractionDigits: o.currency === 'HKD' ? 0 : 2,
        });
        const details = [
          o.sourceType === 'marketplace-ask' ? 'Asking price' : undefined,
          o.availability,
          difference != null
            ? difference > 0
              ? `${fmt.format(difference)} below LEGO`
              : difference < 0
                ? `${fmt.format(-difference)} above LEGO`
                : 'Same as LEGO RRP'
            : undefined,
        ].filter(Boolean).join(' · ');
        return (
          <div
            className="price-offer"
            key={`${o.country}-${o.retailer}-${o.price}-${index}`}
          >
            <span className="offer-source">
              <b>{o.retailer}</b>
              <small>
                {o.country} ·{' '}
                {o.checked ? `checked ${o.checked}` : 'check date not recorded'}
              </small>
            </span>
            <strong>{fmt.format(o.price)}</strong>
            <span className="offer-detail">
              {details || (o.sourceType === 'official-rrp'
                ? 'Official price reference'
                : 'Asking price · not a completed sale')}
              <SourceLink
                href={o.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open ${o.retailer} source`}
              >
                <ExternalLink size={11} />
              </SourceLink>
            </span>
          </div>
        );
      })}
    </div>
  );
}
export function SourceLink({ href, children, ...props }: ComponentProps<'a'>) {
  return isSourceUrl(href) ? <a href={href} {...props}>{children}</a> : null;
}
export function PriceMetric({ label, price }: { label: string; price?: PriceRecord }) {
  return (
    <div className={`detail-metric${price ? '' : ' warn'}`}>
      <span>{label}</span>
      {price ? (
        <>
          <strong>
            <SourceLink href={price.sellerUrl} target="_blank" rel="noreferrer">
              {formatPrice(price.amount, price.currency)}
            </SourceLink>
          </strong>
          <small>
            {price.announcedLaunch
              ? `Launch ${price.announcedLaunch} · Checked ${price.checkedDate}`
              : [price.seller, price.availability].filter(Boolean).join(' · ')}
          </small>
        </>
      ) : (
        <strong>Not verified</strong>
      )}
    </div>
  );
}
