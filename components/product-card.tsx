import { useState, type ComponentProps, type CSSProperties, type ReactElement } from 'react';
import { ChevronDown, Heart } from 'lucide-react';
import type { PriceOffer, Product } from '@/app/catalogue-types';
import { localWebp } from '@/lib/local-product-images';
import { retirementStatus } from '@/lib/retirement-status';
import { setPath } from '@/app/set-path';
import { assetVersion } from '@/app/catalogue-config';
import exchangeRates from '@/data/exchange-rates.json';
import { canBeCheapest, displayOfferGbp, sortOffersByPrice } from '@/lib/cheapest-offer';
import { currentPriceRows, isCurrentOffer } from '@/lib/display-date';
import { displayBuildDate, displayCheapest, amazonSortGbp } from '@/lib/display-cheapest';
import { productPrices } from '@/lib/catalogue-price-observations';
import { recordedRelease, releaseMonthHeading } from '@/lib/monthly-releases.mjs';
import type { PriceRecord } from '@/lib/price-types';
import { formatOfferPrice, formatPrice, officialUkSaleDiscount } from '@/lib/format-price';
import { carousellSellerProfile, isSellerPriceUrl, isSourceUrl } from '@/lib/source-url';
import { retailerLinkGuide } from '@/lib/retailer-price-url';
import { amazonUkOffer } from '@/lib/amazon-uk-offer.mjs';

import { entertainerAwinRel, isEntertainerAwinUrl, isUnavailableEntertainerOffer } from '@/lib/entertainer-awin.mjs';

function sellerLinkRel(seller: string, url?: string) {
  if (seller === 'The Entertainer' && isEntertainerAwinUrl(url)) return entertainerAwinRel;
  return carousellSellerProfile(seller) ? 'nofollow noopener' : 'noreferrer';
}

export function imageSource(image?: string | null) {
  return image?.startsWith('/product-images/') && image.endsWith('.webp')
    ? image + assetVersion
    : image || undefined;
}

type CardImage = { primary?: string; fallback?: string };

export function ProductArt({
  product, image, loading = 'lazy', fetchPriority,
}: {
  product: Pick<Product, 'set' | 'name' | 'color' | 'image'>;
  image?: CardImage;
  loading?: ComponentProps<'img'>['loading'];
  fetchPriority?: ComponentProps<'img'>['fetchPriority'];
}) {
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
          loading={loading}
          fetchPriority={fetchPriority}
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
function carousellListingId(url?: string) {
  if (!isSellerPriceUrl(url)) return undefined;
  const { hostname, pathname } = new URL(url);
  if (!/(^|\.)carousell\.com(\.hk)?$/.test(hostname)) return undefined;
  return pathname.match(/^\/p\/(?:[^/]+-)?(\d+)\/?$/)?.[1];
}

const cardPrices = new WeakMap<Product, ReturnType<typeof computeCardPrices>>();
function getCardPrices(p: Product, asOf = displayBuildDate) {
  if (asOf !== displayBuildDate) return computeCardPrices(p, asOf);
  const cached = cardPrices.get(p);
  if (cached) return cached;
  const prices = computeCardPrices(p, asOf);
  cardPrices.set(p, prices);
  return prices;
}
function computeCardPrices(p: Product, asOf: string) {
  const recorded = productPrices(p, asOf);
  const prices = currentPriceRows(recorded, asOf);
  const cheapest = displayCheapest(p.set, prices, asOf, 0);
  const announcedRrp = prices.find((row) => row.sourceType === 'official-rrp' && row.announcedLaunch &&
    isSellerPriceUrl(row.sellerUrl));
  const featured = cheapest?.offer ?? announcedRrp;
  const officialUkSale = prices.find((row) => officialUkSaleDiscount(row) !== undefined);
  const ukRrpFallback = !officialUkSale && recorded.some((row) => row.marketId === 'UK' &&
    row.checkedDate <= asOf && !isCurrentOffer(row, asOf))
    ? prices.find((row) => row.sourceType === 'official-rrp' && row.marketId === 'UK' && row.seller === 'LEGO UK')
    : undefined;
  const amazon = amazonUkOffer(p.set);
  const amazonPrice = amazon.price && !cheapest?.amazon
    ? { ...amazon, price: amazon.price }
    : undefined;
  // Keep official RRPs as references even when they undercut the current winner.
  const offers = deduplicatePrices(prices, featured).flatMap((row) => {
    const gbp = displayOfferGbp(row, exchangeRates.rates, asOf);
    if (row.sourceType !== 'official-rrp' && cheapest?.current && gbp !== undefined && gbp < cheapest.amountGbp && !canBeCheapest(row, asOf)) return [];
    const url = row.sellerUrl ?? (row.offerEnds ? row.source : undefined);
    if (!isSellerPriceUrl(url) && !(row.offerEnds && isSourceUrl(url))) return [];
    return [{
      offer: { ...toPriceOffer(row), url, timed: Boolean(row.offerEnds), linkGuide: retailerLinkGuide(row.seller, url, row.setNumber) },
      gbp,
      related: Boolean(row.offerEnds || row === ukRrpFallback || row === officialUkSale ||
        isUnavailableEntertainerOffer(row.seller, row.marketId, row.availability)),
    }];
  });
  const rows: CardPriceRow[] = [...offers];
  if (amazonPrice) rows.push({ offer: amazonPrice, gbp: amazonSortGbp(amazon, cheapest, asOf), related: true });
  rows.sort((a, b) => (a.gbp ?? Infinity) - (b.gbp ?? Infinity));
  const discount = (officialUkSale && officialUkSaleDiscount(officialUkSale)) ?? p.discount ?? 0;
  return { rows, cheapest, featured, discount };

}

export function deduplicatePrices(prices: PriceRecord[], winner?: PriceRecord) {
  const winningListing = winner && carousellListingId(winner.sellerUrl);
  const uniquePrices = new Map<string, PriceRecord>();
  for (const row of prices) {
    const listing = carousellListingId(row.sellerUrl);
    if (row === winner || (listing && listing === winningListing)) continue;
    const key = listing
      ? JSON.stringify(['Carousell', listing])
      : JSON.stringify([row.seller, row.marketId, row.sellerUrl, row.offerEnds ?? null,
        row.sourceType === 'official-rrp' ? row.sourceType : null]);
    const previous = uniquePrices.get(key);
    if (!previous || row.checkedDate >= previous.checkedDate) {
      uniquePrices.set(key, row);
    }
  }
  return [...uniquePrices.values()];
}

export function cardPriceSortValue(p: Product, asOf?: string) {
  return getCardPrices(p, asOf).cheapest?.amountGbp ?? Infinity;
}

export function cardDiscount(p: Product, asOf?: string) {
  return getCardPrices(p, asOf).discount;
}

type CardActions =
  | { image: CardImage }
  | { watched: boolean; onWatch: () => void; detailsProduct?: Product | null };

type AmazonCardOffer = ReturnType<typeof amazonUkOffer> & { price: { amount: number; currency: string } };
type CardOffer = (PriceOffer & { timed?: boolean; linkGuide?: string }) | AmazonCardOffer;

type CardPriceRow = { offer: CardOffer; gbp?: number; related: boolean };

function visibleCardPriceRows(prices: ReturnType<typeof computeCardPrices>, related: boolean, gift: boolean) {
  return prices.rows.filter(({ offer, related: showOnRelated }) =>
    (related ? showOnRelated : !gift || 'label' in offer));
}

export function cardShopPrices(product: Product): { marketId: string; seller: string; gbp?: number }[] {
  if (product.status === 'Unconfirmed') return [];
  const prices = getCardPrices(product);
  const featured = prices.featured;
  const sellers = visibleCardPriceRows(prices, false, product.status === 'Gift with purchase')
    .flatMap(({ offer, gbp }) => {
      if ('label' in offer) return [{ marketId: 'UK', seller: 'Amazon UK', gbp }];
      if (offer.sourceType === 'official-rrp') return [];
      return [{ marketId: offer.country, seller: offer.retailer, gbp }];
    });
  if (featured && featured.sourceType !== 'official-rrp') {
    sellers.push({ marketId: featured.marketId, seller: featured.seller, gbp: prices.cheapest?.amountGbp });
  }
  return sellers;
}

function CardPrices({ prices, related = false, gift = false, noPrice = 'Price unavailable' }: {
  noPrice?: string;
  prices: ReturnType<typeof computeCardPrices>;
  related?: boolean;
  gift?: boolean;
}) {
  const { featured, cheapest } = prices;
  const rows = visibleCardPriceRows(prices, related, gift);
  if (related && !featured && !rows.length) return null;
  const amazonIndex = rows.findIndex(({ offer }) => 'label' in offer);
  // Keep the Amazon amount visible and keep every price before it in sequence.
  const visibleCount = related ? rows.length : Math.max(featured ? 2 : 3, amazonIndex + 1);
  const hidden = rows.slice(visibleCount);
  const showSort = cheapest && rows.length > 0 && rows.every(({ gbp }, index) => {
    const previous = index === 0 ? cheapest.amountGbp : rows[index - 1].gbp;
    return gbp !== undefined && previous !== undefined && gbp >= previous;
  });
  const lastPriceIndex = showSort ? rows.length : undefined;
  const featuredUrl = featured?.sellerUrl ?? (featured?.offerEnds ? featured.source : undefined);
  const benchmark = featured && (
    <div className="price-benchmark">
      <SourceLink href={featuredUrl} target="_blank" rel={cheapest?.amazon?.rel ?? sellerLinkRel(featured.seller, featuredUrl)} title={retailerLinkGuide(featured.seller, featuredUrl, featured.setNumber)}>
        <strong>{formatPrice(featured.amount, featured.currency)}</strong>
        <small>{featured.marketId} · {featured.seller}</small>
        {cheapest?.current && <span className="cheapest-badge">Cheapest</span>}
      </SourceLink>
    </div>
  );
  const visibleOffers = rows.slice(0, visibleCount).map(({ offer }) => offer);
  const morePrices = hidden.length > 0 && (
    <details className="more-prices">
      <summary>
        <ChevronDown size={16} aria-hidden="true" />
        More prices ({hidden.length})
      </summary>
      <ProductOfferList offers={hidden.map(({ offer }) => offer)} start={visibleCount + 1} lastPriceIndex={lastPriceIndex} />
    </details>
  );
  return (
    <div className="price-block">
      {showSort ? (
        <div className="price-scale-layout">
          <div className="price-scale">
            <span>LOW</span>
            <span className="price-scale-arrow" aria-hidden="true" />
            <span>HIGH</span>
          </div>
          <div className="price-scale-content">
            <ProductOfferList offers={visibleOffers} lastPriceIndex={lastPriceIndex} benchmark={benchmark} />
            {morePrices}
          </div>
        </div>
      ) : (
        <>
          {benchmark || (!gift && !rows.length && <strong>{noPrice}</strong>)}
          <ProductOfferList offers={visibleOffers} />
          {morePrices}
        </>
      )}
    </div>
  );
}

function releaseLabel(product: Product) {
  const release = recordedRelease(product);
  if (!release) return '';
  return (release.day ? release.day + ' ' : '') + releaseMonthHeading(release.month);
}

export function ProductCard({
  p,
  heading: Heading = 'h3',
  asOf,
  retirementNote,
  noLongerSoldByLegoUk,
  release,
  discount: shownDiscount,
  ...actions
}: { p: Product; asOf?: string; discount?: number; heading?: 'h2' | 'h3'; retirementNote?: string; noLongerSoldByLegoUk?: boolean; release?: { released: boolean } } & CardActions) {
  const prices = getCardPrices(p, asOf);
  const discount = shownDiscount ?? prices.discount;
  const unconfirmed = p.status === 'Unconfirmed';
  const gift = p.status === 'Gift with purchase';
  const detailsProduct = 'image' in actions || actions.detailsProduct === undefined ? p : actions.detailsProduct;
  const detailsPath = detailsProduct && setPath(detailsProduct);
  const image = 'image' in actions ? actions.image : undefined;
  return (
    <article className="product-card">
      <div className="product-media">
        {detailsPath ? (
          <a className="card-image-link" href={detailsPath} aria-label={`View ${p.name}`}>
            <ProductArt product={p} image={image} />
          </a>
        ) : <ProductArt product={p} image={image} />}
        <RetirementBadge set={p.set} />
        {Boolean(discount) && <em>−{discount}%</em>}
      </div>
      <div className="product-content">
        <div className="set-meta">
          <span>{p.theme}</span>
          <b>#{p.set}</b>
        </div>
        <Heading className="card-title">{p.name}</Heading>
        {retirementNote && <p className="retirement-source-note">{retirementNote}</p>}
        {noLongerSoldByLegoUk && <p className="retirement-source-note">No longer sold by LEGO UK</p>}
        <CardSpecs product={p} />
        {release && <p className="release-date">{release.released ? 'Released' : 'Coming'} {releaseLabel(p)}</p>}
        {!release && p.status === 'Announced' && (
          <p>{p.release}{p.age && p.age !== '—' && ` · Ages ${p.age}`}</p>
        )}
        {unconfirmed && <p>Unconfirmed · <SourceLink href={p.source}>Reported {p.checked}</SourceLink></p>}
        {!unconfirmed && <CardPrices prices={prices} gift={gift} noPrice={release && !release.released ? 'No price yet' : undefined} />}
        <div className="card-actions">
          {detailsPath && (
            <a className="card-details-link" href={detailsPath}>
              {gift || unconfirmed ? 'Details' : 'Compare prices'}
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
function RetirementBadge({ set }: { set: string }) {
  const status = retirementStatus(set);
  if (!status) return null;
  return <span className={`quality ${status === 'Retiring soon' ? 'retailer' : 'retired'}`}>{status}</span>;
}

function CardSpecs({ product: p }: { product: Product }) {
  const pieces = p.pieces?.toLocaleString('en-GB');
  if (!pieces) return null;
  return (
    <div className="specs">
      <span>{pieces}<small>pieces</small></span>
    </div>
  );
}

export function RelatedSetCard({ p, image, asOf }: { p: Product; image: CardImage; asOf?: string }) {
  return (
    <article className="product-card related-set-card">
      <a className="related-set-link" href={setPath(p)} aria-labelledby={`related-set-${p.set}`}>
        <div className="product-media">
          <ProductArt product={p} image={image} />
          <RetirementBadge set={p.set} />
        </div>
        <div className="product-content">
          <h3 className="card-title" id={`related-set-${p.set}`}>{p.name}</h3>
          <CardSpecs product={p} />
          {p.status === 'Unconfirmed' && <p>Unconfirmed</p>}
        </div>
      </a>
      {p.status !== 'Unconfirmed' && <CardPrices prices={getCardPrices(p, asOf)} related />}
    </article>
  );
}

export function productOffers(p: Product, prices = currentPriceRows(productPrices(p))): PriceOffer[] {
  // Preserve the previous display order for offers without usable rates.
  const displayPrices = prices
    .filter((r) => isSellerPriceUrl(r.sellerUrl))
    .sort(
      (a, b) =>
        ['UK', 'HK', 'TW'].indexOf(a.marketId) -
          ['UK', 'HK', 'TW'].indexOf(b.marketId) || a.amount - b.amount,
    );
  return sortOffersByPrice(displayPrices, exchangeRates.rates).map(toPriceOffer);
}

function toPriceOffer(r: PriceRecord): PriceOffer {
  return {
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
  };
}
function AmazonPriceLink({ offer }: { offer: AmazonCardOffer }) {
  return (
    <a className="price-offer" href={offer.href} target={offer.target} rel={offer.rel}>
      <span>{offer.label}</span>
      <strong>{formatPrice(offer.price.amount, offer.price.currency)}</strong>
    </a>
  );
}

// Charles wants only the shop and price in each row. Dates, stock and source types belong on the set page.
function ProductOfferList({ offers, start = 0, lastPriceIndex, benchmark }: {
  offers: CardOffer[];
  start?: number;
  lastPriceIndex?: number;
  benchmark?: ReactElement | null;
}) {
  if (!offers.length) return null;
  const links = offers.map((offer, index) => 'label' in offer ? (
    <AmazonPriceLink key={offer.href} offer={offer} />
  ) : (
    <SourceLink
      className="price-offer"
      key={`${offer.country}-${offer.retailer}-${offer.price}-${index}`}
      href={offer.url}
      target="_blank"
      rel={sellerLinkRel(offer.retailer, offer.url)}
      title={offer.linkGuide}
    >
      <span>{offer.country} · {offer.retailer}</span>
      <strong>{offer.timed ? formatPrice(offer.price, offer.currency) : formatOfferPrice(offer.price, offer.currency)}</strong>
    </SourceLink>
  ));
  if (lastPriceIndex === undefined) return <div className="price-offers">{links}</div>;

  const rows = benchmark ? [benchmark, ...links] : links;
  return (
    // oxlint-disable-next-line jsx-a11y/no-redundant-roles -- Preserve list semantics in Safari when CSS removes markers.
    <ol className="price-offers scaled-prices" role="list" start={start ? start + 1 : undefined}>
      {rows.map((row, index) => (
        <li key={row.key ?? 'benchmark'} style={{ '--price-step': `${100 * (start + index) / lastPriceIndex}%` } as CSSProperties}>
          {row}
        </li>
      ))}
    </ol>
  );
}
export function SourceLink({ href, children, ...props }: ComponentProps<'a'>) {
  return isSourceUrl(href) ? <a href={href} {...props}>{children}</a> : null;
}
