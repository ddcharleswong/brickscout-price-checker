'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Bell,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Heart,
  Info,
  Menu,
  PackageSearch,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { MarketPricePanel } from '@/components/market-price-panel';
import { PriceHistoryChart } from '@/components/price-history-chart';
import {
  announcedRrpLabel,
  latestLinkedPrices,
  type PriceRecord,
} from '@/lib/price-types';
import exchangeRates from '@/data/exchange-rates.json';
import { cheapestOffer, sortOffersByPrice } from '@/lib/cheapest-offer';
import { formatPrice } from '@/lib/format-price';
import { cataloguePriceObservations } from '@/lib/catalogue-price-observations';
import { isSellerPriceUrl, isSourceUrl } from '@/lib/source-url';
import type { PriceOffer, Product } from './catalogue-types';
import type { CatalogueBootstrap, FullCatalogue } from './catalogue-bootstrap';
import { featuredCategories, matchesCategory } from './catalogue-categories';
import { assetVersion, catalogueUrl, jays2026, legoRetiring, brickFanaticsRetiring, retirementChecked } from './catalogue-config';

const qualityClass = (q: string) =>
  q.includes('Official')
    ? 'official'
    : q.includes('Cross')
      ? 'cross'
      : q.includes('Mock')
        ? 'mock'
        : q.includes('only')
          ? 'retailer-only'
          : 'retailer';

let catalogueRequest: Promise<FullCatalogue> | undefined;

function loadCatalogue() {
  catalogueRequest ??= (async () => {
    try {
      const response = await fetch(catalogueUrl, { cache: 'no-cache' });
      if (!response.ok) throw new Error('Catalogue request failed');
      const data: FullCatalogue = await response.json();
      if (!Array.isArray(data.products) || !data.products.length ||
          !Array.isArray(data.officialRetiring) || !Array.isArray(data.retiringProducts)) {
        throw new Error('Invalid catalogue response');
      }
      return data;
    } catch (error) {
      catalogueRequest = undefined;
      throw error;
    }
  })();
  return catalogueRequest;
}

export default function Catalogue({ initial }: { initial: CatalogueBootstrap }) {
  const {
    total, themes, categoryCounts, hkVerified, twVerified, taiwanCount,
    ukPriceCount, retiringCount, novemberProducts, featuredProducts, categoryImages,
  } = initial;
  const [fullCatalogue, setFullCatalogue] = useState<FullCatalogue | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const products = fullCatalogue?.products ?? initial.products;
  const retry = () => {
    setLoadFailed(false);
    setLoadAttempt((attempt) => attempt + 1);
  };
  const [page, setPage] = useState<
    'catalogue' | 'detail' | 'watchlist' | 'retiring'
  >('catalogue');
  const [selected, setSelected] = useState(products[0]);
  const [query, setQuery] = useState('');
  const [theme, setTheme] = useState('All themes');
  const [october, setOctober] = useState(false);
  const [sort, setSort] = useState('Newest release');
  const [showAll, setShowAll] = useState(false);
  const [filters, setFilters] = useState(false);
  const [watch, setWatch] = useState<string[]>([]);
  const [watchLoaded, setWatchLoaded] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    let mounted = true;
    queueMicrotask(() => {
      if (!mounted) return;
      try {
        const saved: unknown = JSON.parse(
          localStorage.getItem('brickscout.watchlist') || '[]',
        );
        if (Array.isArray(saved)) {
          setWatch([...new Set(saved.filter((id): id is string => typeof id === 'string'))]);
        }
      } catch { /* Storage may be unavailable or contain invalid JSON. */ }
      setWatchLoaded(true);
    });
    return () => { mounted = false; };
  }, []);
  useEffect(() => {
    if (!watchLoaded) return;
    try { localStorage.setItem('brickscout.watchlist', JSON.stringify(watch)); }
    catch { /* Keep the in-memory watchlist usable when storage is unavailable. */ }
  }, [watch, watchLoaded]);
  const [alert, setAlert] = useState(false);
  const needsFull = Boolean(query || theme !== 'All themes' || october || sort !== 'Newest release' || showAll);
  const isCatalogueRequested = needsFull || page === 'watchlist' || page === 'retiring';
  const visibleCount = fullCatalogue || needsFull ? undefined : total;
  useEffect(() => {
    if (!isCatalogueRequested || fullCatalogue) return;
    let active = true;
    loadCatalogue().then(
      (data) => { if (active) setFullCatalogue(data); },
      () => { if (active) setLoadFailed(true); },
    );
    return () => { active = false; };
  }, [isCatalogueRequested, fullCatalogue, loadAttempt]);
  const [toast, setToast] = useState('');
  const notify = (x: string) => {
    setToast(x);
    setTimeout(() => setToast(''), 2200);
  };
  const open = (p: Product) => {
    setSelected(p);
    setPage('detail');
    window.scrollTo(0, 0);
  };
  const visible = useMemo(() => {
    let list = products.filter(
      (p) =>
        (!query ||
          `${p.set} ${p.name} ${p.theme}`
            .toLowerCase()
            .includes(query.toLowerCase())) &&
        matchesCategory(p, theme) &&
        (!october || p.month === 'October 2026'),
    );
    if (sort === 'Lowest current price') {
      list.sort((a, b) => cardPriceSortValue(a) - cardPriceSortValue(b));
    }
    if (sort === 'Highest discount')
      list = [...list].sort((a, b) => (b.discount ?? 0) - (a.discount ?? 0));
    if (sort === 'Most pieces')
      list = [...list].sort((a, b) => (b.pieces ?? 0) - (a.pieces ?? 0));
    if (sort === 'Highest data confidence')
      list = [...list].sort(
        (a, b) =>
          (b.official ? 2 : b.quality === 'Cross-checked' ? 1 : 0) -
          (a.official ? 2 : a.quality === 'Cross-checked' ? 1 : 0),
      );
    return list;
  }, [products, query, theme, october, sort]);
  useEffect(() => {
    const c = (
      document as unknown as {
        modelContext?: {
          registerTool?: (t: unknown, o?: unknown) => void | Promise<void>;
        };
      }
    ).modelContext;
    if (!c?.registerTool) return;
    const a = new AbortController();
    void Promise.resolve(
      c.registerTool(
        {
          name: 'search_catalogue',
          title: 'Search catalogue',
          description:
            'Search the visible ZoeBrick LEGO catalogue by set number or name.',
          inputSchema: {
            type: 'object',
            properties: { query: { type: 'string' } },
            required: ['query'],
            additionalProperties: false,
          },
          annotations: { readOnlyHint: true, untrustedContentHint: false },
          async execute(input: unknown) {
            const q = String((input as { query: string }).query || '');
            setQuery(q);
            setPage('catalogue');
            const { products } = await loadCatalogue();
            return {
              matches: products.filter((p) =>
                `${p.set} ${p.name}`.toLowerCase().includes(q.toLowerCase()),
              ).length,
            };
          },
        },
        { signal: a.signal },
      ),
    ).catch(() => undefined);
    return () => a.abort();
  }, []);
  const toggleWatch = (set: string) =>
    setWatch((w) =>
      w.includes(set) ? w.filter((x) => x !== set) : [...w, set],
    );
  const categoryButton = (category: string) => {
    const image = categoryImages[category];
    return (
      <button
        key={category}
        type="button"
        className={theme === category ? 'active' : ''}
        aria-pressed={theme === category}
        onClick={() => {
          setTheme(category);
          setOctober(false);
          document.getElementById('catalogue')?.scrollIntoView();
        }}
      >
        {/* Thumbnails are already resized and encoded as static WebP assets. */}
        {/* oxlint-disable-next-line next/no-img-element */}
        <img src={image.path + assetVersion} alt={image.name}
          width={image.width} height={image.height} loading="lazy" />
        <span>{category === 'All themes' ? 'All sets' : category}</span>
        <b>{categoryCounts[category]}</b>
      </button>
    );
  };
  return (
    <main className="catalogue-app">
      <header className="catalogue-header">
        <button
          className="cat-brand"
          onClick={() => setPage('catalogue')}
          aria-label="ZoeBrick home"
        >
          <img
            src="/zoebrick-logo.png?v=20261121b"
            alt="ZoeBrick"
            width={144}
            height={43}
          />
        </button>
        <nav id="header-nav" className={menuOpen ? 'menu-open' : ''}>
          <button
            className={page === 'catalogue' ? 'active' : ''}
            onClick={() => setPage('catalogue')}
          >
            New products
          </button>
          <button
            onClick={() => {
              setPage('catalogue');
              setOctober(true);
            }}
          >
            October 2026 (archive)
          </button>
          <button
            className={page === 'retiring' ? 'active' : ''}
            onClick={() => setPage('retiring')}
          >
            Retiring soon <em>{retiringCount}</em>
          </button>
          <button
            className={page === 'watchlist' ? 'active' : ''}
            onClick={() => setPage('watchlist')}
          >
            Watchlist <em>{watch.length}</em>
          </button>
        </nav>
        <div className="cat-actions">
          <button className="icon" aria-label="Watchlist alerts" aria-expanded={alertsOpen} aria-controls="watchlist-alerts" onClick={() => setAlertsOpen((open) => !open)}>
            <Bell size={18} />
          </button>
          <button className="mobile-menu" aria-label="Toggle navigation" aria-expanded={menuOpen} aria-controls="header-nav" onClick={() => setMenuOpen((open) => !open)}>
            <Menu size={19} />
          </button>
        </div>
        {alertsOpen && (
          <div id="watchlist-alerts" className="alerts-panel">
            <strong>Watchlist alerts</strong>
            <p>No price-drop notifications yet. Your watchlist contains {watch.length} {watch.length === 1 ? 'set' : 'sets'}.</p>
          </div>
        )}
      </header>
      <div className="research-banner">
        <Info size={15} />
        <span>
          <b>Research prototype</b> · Hong Kong prices include recorded retailer
          prices and Carousell asking prices. Prices and stock may change after
          the recorded check date.
        </span>
        <button
          onClick={() =>
            notify(
              'Prices are matched by exact LEGO set number. Hong Kong listing prices are asking prices, not completed sales, and are separate from official RRP.',
            )
          }
        >
          How we verify data
        </button>
      </div>
      {page === 'catalogue' && (
        <FeaturedCarousel
          products={featuredProducts}
          onOpen={open}
          onBrowse={() => {
            setQuery('');
            document
              .querySelector('.catalogue-shell')
              ?.scrollIntoView();
          }}
        />
      )}
      {page === 'catalogue' && (
        <>
          <section className="catalogue-hero">
            <div className="shell">
              <span className="cat-kicker">
                <Sparkles size={14} /> MARKET INTELLIGENCE
              </span>
              <h1>
                New LEGO products,
                <br />
                <em>with the evidence attached.</em>
              </h1>
              <p>
                Explore {total} researched sets across current and
                upcoming releases. Asking prices, official RRPs and sold
                evidence stay separate.
              </p>
              <form onSubmit={(e) => e.preventDefault()}>
                <Search size={20} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search set number, product or theme"
                  aria-label="Search catalogue"
                />
                <kbd>⌘ K</kbd>
              </form>
              <div className="catalogue-stats">
                <span>
                  <strong>{total}</strong> products tracked
                </span>
                <span>
                  <strong>{ukPriceCount}</strong> UK price records
                </span>
                <span>
                  <strong>{hkVerified}</strong> HK price-covered sets
                </span>
                <span>
                  <strong>{twVerified}</strong> verified TW prices
                </span>
              </div>
            </div>
          </section>
          <section className="category-directory shell">
            <div className="category-heading">
              <div>
                <span className="cat-kicker">SHOP BY LEGO SERIES</span>
                <h2>Browse categories</h2>
              </div>
              <a
                href="https://www.bidbuy4u.com.tw/pages/sets-category"
                target="_blank"
                rel="noreferrer"
              >
                BidBuy4U category source <ExternalLink size={14} />
              </a>
            </div>
            <div className="category-grid category-featured" aria-label="Featured categories">
              {featuredCategories.map(categoryButton)}
            </div>
            <div className="category-grid">
              {themes.map(categoryButton)}
            </div>
          </section>
          {novemberProducts.length > 0 && (
            <section className="october-strip shell">
              <div>
                <span>NOVEMBER 2026</span>
                <h2>New releases</h2>
                <p>
                  Confirmed on LEGO UK; release status and source links shown on
                  each set.
                </p>
              </div>
              <div className="october-mini">
                {novemberProducts.map((p) => (
                  <button key={p.set} onClick={() => open(p)}>
                    <ProductArt product={p} />
                    <span>
                      <small>
                        #{p.set} · {p.release}
                      </small>
                      <b>{p.name}</b>
                    </span>
                  </button>
                ))}
              </div>
              <button
                className="view-oct"
                onClick={() => {
                  setOctober(false);
                  document
                    .querySelector('.catalogue-shell')
                    ?.scrollIntoView();
                }}
              >
                View catalogue ↓
              </button>
            </section>
          )}

          <section className="catalogue-shell shell" id="catalogue">
            <div className="catalogue-top">
              <div>
                <span className="cat-kicker">CATALOGUE</span>
                <h2>
                  {october ? 'October 2026 releases' : 'New LEGO Products'}
                </h2>
                <p>{!fullCatalogue && needsFull ? 'Full catalogue' : `${visibleCount ?? visible.length} products`} · English-first research view</p>
              </div>
              <div>
                <button
                  className="filters-button"
                  onClick={() => setFilters(!filters)}
                >
                  <SlidersHorizontal size={16} /> Filters {october && <i>1</i>}
                </button>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort products"
                >
                  <option>Newest release</option>
                  <option>Lowest current price</option>
                  <option>Lowest landed price</option>
                  <option>Highest discount</option>
                  <option>Most pieces</option>
                  <option>Best price per piece</option>
                  <option>Most recent sold price</option>
                  <option>Highest data confidence</option>
                </select>
              </div>
            </div>
            <div className="catalogue-body">
              <aside className={filters ? 'open' : ''}>
                <button
                  className="close-filters"
                  onClick={() => setFilters(false)}
                >
                  <X />
                </button>
                <h3>Filter catalogue</h3>
                <label>
                  Theme
                  <select
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                  >
                    {themes.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={october}
                    onChange={(e) => setOctober(e.target.checked)}
                  />
                  <span>October 2026 releases</span>
                </label>
                <FilterChecks
                  title="Availability"
                  labels={[
                    'Available today',
                    'Upcoming / pre-order',
                    'Official exclusive',
                  ]}
                />
                <FilterChecks
                  title="Data coverage"
                  labels={[
                    'Sold-price data available',
                    'UK price verified',
                    'Hong Kong price verified',
                  ]}
                />
                <FilterChecks
                  title="Price range"
                  labels={['Under £50', '£50–£149', '£150–£299', '£300+']}
                />
                <button
                  className="clear"
                  onClick={() => {
                    setTheme('All themes');
                    setOctober(false);
                    setQuery('');
                  }}
                >
                  Clear all filters
                </button>
              </aside>
              <div className="products-area">
                {!fullCatalogue && needsFull ? (
                  loadFailed ? <ErrorState retry={retry} /> : <LoadingState />
                ) : visible.length === 0 ? (
                  <EmptyState
                    clear={() => {
                      setQuery('');
                      setTheme('All themes');
                      setOctober(false);
                    }}
                  />
                ) : (
                  <>
                    <div className="product-grid">
                      {(showAll ? visible : visible.slice(0, 60)).map((p) => (
                        <ProductCard
                          key={p.set}
                          p={p}
                          watched={watch.includes(p.set)}
                          onWatch={() => toggleWatch(p.set)}
                          onOpen={() => open(p)}
                        />
                      ))}
                    </div>
                    {!showAll && (visibleCount ?? visible.length) > 60 && (
                      <button
                        className="clear"
                        type="button"
                        onClick={() => setShowAll(true)}
                      >
                        Show all {visibleCount ?? visible.length} results
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </section>
          <section className="data-summary shell">
            <div>
              <span className="cat-kicker">DATA UPDATE SUMMARY</span>
              <h2>What this catalogue contains</h2>
              <p>
                Upcoming release intelligence comes from Jay&apos;s Brick Blog.
                Hong Kong records include prices from HobbyDigi and Kidsland
                LEGO Certified Store, along with BrickDeal asking prices on
                Carousell. Taiwan categories, prices and product photography
                come from BidBuy4U.
              </p>
              <div className="source-links">
                <a
                  className="data-source-link"
                  href={jays2026}
                  target="_blank"
                  rel="noreferrer"
                >
                  2026 release source <ExternalLink size={14} />
                </a>
                <a
                  className="data-source-link"
                  href="https://www.bidbuy4u.com.tw/pages/sets-category"
                  target="_blank"
                  rel="noreferrer"
                >
                  Taiwan category directory <ExternalLink size={14} />
                </a>
              </div>
            </div>
            <div className="summary-grid">
              <Summary n={String(total)} label="Products tracked" />
              <Summary n={String(ukPriceCount)} label="UK price records" />
              <Summary n={String(hkVerified)} label="HK price records" />
              <Summary n={String(twVerified)} label="Verified TW prices" />
              <Summary
                n={String(taiwanCount)}
                label="Taiwan set records"
              />
              <Summary n={String(themes.length - 2)} label="LEGO categories" />
            </div>
          </section>
        </>
      )}
      {page === 'retiring' && !fullCatalogue && (
        <section className="shell watchlist-page">
          {loadFailed ? <ErrorState retry={retry} /> : <LoadingState />}
        </section>
      )}
      {page === 'retiring' && fullCatalogue && (
        <section className="shell watchlist-page">
          <div className="page-heading">
            <span className="cat-kicker">
              OFFICIAL LEGO UK LISTING · CHECKED{' '}
              {retirementChecked.toUpperCase()}
            </span>
            <h1>LEGO sets retiring soon</h1>
            <p>
              Every set below was present in the first four product pages
              checked on LEGO UK’s official “Last Chance to Buy” category, on{' '}
              {retirementChecked}. This is a verified sample, not the full
              listing of 329 products; LEGO’s product cards currently omit the
              sets from pages 1–4 whose exact product details are shown here.
            </p>
            <div className="source-links">
              <a
                className="data-source-link"
                href={legoRetiring}
                target="_blank"
                rel="noreferrer"
              >
                LEGO UK · Last Chance to Buy <ExternalLink size={14} />
              </a>
            </div>
          </div>
          <div className="retirement-notice">
            <b>Official category membership verified.</b> These products were
            listed by LEGO UK as “Retiring soon”. Availability and price may
            change; check each live LEGO product page. Selected sets are shown
            here, not all 329 category items.
            <span className="retirement-source-note">
              Source checked 7 Oct 2026 · GBP prices shown are from the category
              snapshot, not separately rechecked as live offers.
            </span>
          </div>
          <div className="product-grid">
            {fullCatalogue.officialRetiring.map(({ card, detail }) => (
              <ProductCard
                key={card.set}
                p={card}
                watched={watch.includes(card.set)}
                onWatch={() => toggleWatch(card.set)}
                onOpen={() => open(detail)}
              />
            ))}
          </div>
          <div className="retirement-notice">
            <b>Third-party forecast · separate from LEGO confirmation.</b> These
            three sets are reported by Brick Fanatics as expected to retire in
            2026; they are not labelled officially retiring unless LEGO’s own
            category confirms them.
            <div className="product-grid" style={{ marginTop: 14 }}>
              {fullCatalogue.retiringProducts.map((p) => (
                <ProductCard
                  key={p.set}
                  p={p}
                  watched={watch.includes(p.set)}
                  onWatch={() => toggleWatch(p.set)}
                  onOpen={() => open(p)}
                />
              ))}
            </div>
            <a
              className="data-source-link"
              href={brickFanaticsRetiring}
              target="_blank"
              rel="noreferrer"
            >
              Brick Fanatics · 3 August 2026 forecast <ExternalLink size={14} />
            </a>
          </div>
        </section>
      )}
      {page === 'detail' && (
        <ProductDetail
          p={selected}
          watched={watch.includes(selected.set)}
          onBack={() => setPage('catalogue')}
          onWatch={() => toggleWatch(selected.set)}
          alert={alert}
          setAlert={(v) => {
            setAlert(v);
            notify(v ? 'Demo alert created' : 'Demo alert removed');
          }}
        />
      )}
      {page === 'watchlist' && (
        <section className="shell watchlist-page">
          <div className="page-heading">
            <span className="cat-kicker">SAVED SETS</span>
            <h1>Your watchlist</h1>
            <p>{watch.length} sets with price movement and release status.</p>
          </div>
          {!fullCatalogue ? (loadFailed ? <ErrorState retry={retry} /> : <LoadingState />) : (
          <div className="product-grid">
            {products
              .filter((p) => watch.includes(p.set))
              .map((p) => (
                <ProductCard
                  key={p.set}
                  p={p}
                  watched
                  onWatch={() => toggleWatch(p.set)}
                  onOpen={() => open(p)}
                />
              ))}
          </div>
          )}
          {fullCatalogue && watchLoaded && watch.length === 0 && (
            <EmptyState clear={() => setPage('catalogue')} />
          )}
        </section>
      )}
      {toast && (
        <div className="toast">
          <Check size={16} />
          {toast}
        </div>
      )}
      <footer>
        <div className="shell">
          <b>ZoeBrick</b>
          <span>
            Independent research prototype · Not affiliated with the LEGO Group
            or any retailer.
          </span>
          <span>
            Release: Jay&apos;s Brick Blog · HK: Kidsland LEGO Certified Store
            (checked 14 Nov 2026), HobbyDigi, and BrickDeal (Carousell)
            · TW: LCSTW LEGO Authorized Store (checked 14 Nov 2026) and BidBuy4U
            boxed catalogue; older records retain their own dates
          </span>
          <Link
            href="/changelog"
            style={{ color: 'var(--blue)', fontWeight: 800 }}
          >
            Price changelog
          </Link>
        </div>
      </footer>
    </main>
  );
}

function imageSource(image?: string | null) {
  return image?.startsWith('/product-images/') && image.endsWith('.webp')
    ? image + assetVersion
    : image || undefined;
}

function ProductArt({ product }: { product: Product }) {
  const fallbackImage = `/product-images/${product.set}.jpg`;
  const primaryImage = imageSource(product.image) ?? fallbackImage;
  const [failure, setFailure] = useState<{
    primaryImage: string;
    fallbackImage: string;
    src: string;
  } | null>(null);
  const failedSrc =
    failure?.primaryImage === primaryImage && failure.fallbackImage === fallbackImage
      ? failure.src
      : null;
  const src = failedSrc === primaryImage ? fallbackImage : primaryImage;
  const imageUnavailable = product.image === null || failedSrc === fallbackImage;
  const handleImageError = () => setFailure({ primaryImage, fallbackImage, src });

  return (
    <div
      className="product-art"
      style={{ '--theme': product.color } as React.CSSProperties}
    >
      {!imageUnavailable && (
        <img
          key={src}
          src={src}
          alt={`${product.name} product set`}
          width={400}
          height={400}
          loading="lazy"
          ref={(image) => {
            if (image?.complete && image.naturalWidth === 0) handleImageError();
          }}
          onError={handleImageError}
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
function FeaturedCarousel({
  products,
  onOpen,
  onBrowse,
}: {
  products: Product[];
  onOpen: (p: Product) => void;
  onBrowse: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (products.length < 2 || paused) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timer = window.setInterval(() => {
      if (!reducedMotion.matches) setIndex((i) => (i + 1) % products.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [products.length, paused]);
  if (!products.length) return null;
  const p = products[index];
  const rrp = productPrices(p).find((row) => row.sourceType === 'official-rrp');
  return (
    <section
      className="featured-hero"
      aria-label="Featured products"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null))
          setPaused(false);
      }}
    >
      <div className="shell featured-inner">
        <div className="featured-copy">
          <span className="featured-kicker">
            <Sparkles size={14} /> THIS WEEK’S FEATURED PICK
          </span>
          <div className="featured-slide" key={p.set}>
            <p className="featured-theme">
              {p.theme} · SET #{p.set}
            </p>
            <h2>{p.name}</h2>
            <p className="featured-subtitle">
              {p.set === '11390'
                ? 'LEGO Icons Dragon Ball: Shenron & Goku — official LEGO UK store price, £129.99, 1,764 pieces.'
                : `${p.theme} spotlight — browse this week’s selected LEGO sets and compare source-backed prices.`}
            </p>
            <div className="featured-price">
              <span>LEGO UK official price</span>
              <strong>
                {rrp
                  ? formatPrice(rrp.amount, rrp.currency)
                  : 'Price unverified'}
              </strong>
            </div>
          </div>
          <div className="featured-actions">
            <button className="featured-primary" onClick={() => onOpen(p)}>
              View product <ChevronRight size={16} />
            </button>
            <button className="featured-secondary" onClick={onBrowse}>
              Browse catalogue
            </button>
          </div>
          <div className="featured-controls">
            <button
              aria-label="Previous featured product"
              onClick={() =>
                setIndex((i) => (i - 1 + products.length) % products.length)
              }
            >
              <ChevronLeft size={17} />
            </button>
            <div
              className="featured-dots"
              aria-label={`Slide ${index + 1} of ${products.length}`}
            >
              {products.map((item, i) => (
                <button
                  key={item.set}
                  className={i === index ? 'active' : ''}
                  aria-label={`Show ${item.name}`}
                  aria-current={i === index ? 'true' : undefined}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
            <button
              aria-label="Next featured product"
              onClick={() => setIndex((i) => (i + 1) % products.length)}
            >
              <ChevronRight size={17} />
            </button>
            <span>
              {String(index + 1).padStart(2, '0')} /{' '}
              {String(products.length).padStart(2, '0')}
            </span>
          </div>
        </div>
        <button
          className="featured-art"
          onClick={() => onOpen(p)}
          aria-label={`View ${p.name}`}
        >
          <div className="featured-slide featured-image" key={p.set}>
            <ProductArt product={p} />
          </div>
          <span className="featured-art-label">
            FEATURED SET <b>#{p.set}</b>
          </span>
        </button>
      </div>
    </section>
  );
}
function ProductVideos({ p }: { p: Product }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const videos = p.videos ?? [];
  const selected = videos[selectedIndex] ?? videos[0];
  if (!selected) return null;
  return (
    <section
      className="detail-panel product-videos"
      aria-label="Product videos"
    >
      <h2>Product videos</h2>
      <div className="product-videos-player">
        {selected.mediaType === 'mp4' ? (
          <video
            key={selected.mediaUrl}
            controls
            preload="metadata"
            poster={imageSource(p.image)}
            aria-label={selected.title}
          >
            <source src={selected.mediaUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        ) : (
          <iframe
            key={selected.youtubeId}
            src={`https://www.youtube-nocookie.com/embed/${selected.youtubeId}`}
            title={selected.title}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        )}
      </div>
      <ul className="product-videos-list">
        {videos.map((video, index) => (
          <li key={video.sourcePageUrl + video.title}>
            <button
              type="button"
              aria-pressed={selected === video}
              onClick={() => setSelectedIndex(index)}
            >
              <strong>{video.title}</strong>
              <span>
                {video.sourceName} ·{' '}
                {video.kind === 'official-product'
                  ? 'Official product video'
                  : 'Third-party designer interview'}
              </span>
            </button>
            <SourceLink
              href={video.sourcePageUrl}
              target="_blank"
              rel="noreferrer"
            >
              Source:{' '}
              {video.kind === 'official-product'
                ? 'LEGO official product page'
                : `${video.sourceName} YouTube`}{' '}
              <ExternalLink size={13} />
            </SourceLink>
          </li>
        ))}
      </ul>
    </section>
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

function deduplicatePrices(prices: PriceRecord[], winner?: PriceRecord) {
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

function cardPriceSortValue(p: Product) {
  return getCardPrices(p).cheapest?.amountGbp ?? Infinity;
}

function cardOfferStatus(offer: PriceRecord) {
  if (offer.sourceType === 'official-rrp')
    return offer.availability || 'Official price reference';
  if (offer.sourceType === 'marketplace-ask') return 'Asking price';
  return offer.availability || 'Retailer price recorded';
}

function ProductCard({
  p,
  watched,
  onWatch,
  onOpen,
}: {
  p: Product;
  watched: boolean;
  onWatch: () => void;
  onOpen: () => void;
}) {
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
        <ProductArt product={p} />
        <span className={`quality ${qualityClass(p.quality)}`}>
          <ShieldCheck size={11} />
          {p.quality}
        </span>
        {p.discount && <em>−{p.discount}%</em>}
      </div>
      <div className="product-content">
        <div className="set-meta">
          <span>{p.theme}</span>
          <b>#{p.set}</b>
        </div>
        <h3>{p.name}</h3>
        <div className="specs">
          <span>
            {p.pieces ? p.pieces.toLocaleString() : '—'}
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
          <div className="price-benchmark">
            {winner ? (
              <SourceLink href={winner.sellerUrl} target="_blank" rel="noreferrer">
                <strong>{formatPrice(winner.amount, winner.currency)}</strong>
                <small>{winner.marketId} · {winner.seller}</small>
              </SourceLink>
            ) : !gift && !announcedRrp ? (
              <strong>Price unavailable</strong>
            ) : null}
          </div>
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
          {!gift && <button onClick={onOpen}>Compare prices</button>}
          <button onClick={onOpen}>Details</button>
          <button
            className={watched ? 'watched' : ''}
            onClick={onWatch}
            aria-label={watched ? 'Remove from watchlist' : 'Add to watchlist'}
          >
            <Heart size={16} fill={watched ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
    </article>
  );
}
// Dated observations supply current sources, availability and reference prices.
// The pay-today amount is primary in every market; list figures stay secondary.
function productPrices(p: Product): PriceRecord[] {
  const offers = [...(p.offers || [])];
  if (
    p.price != null &&
    !p.official &&
    !(p.retailer === 'LEGO UK' && p.officialRrpSource) &&
    p.retailer !== 'Reported UK RRP' &&
    p.retailer !== 'Example source' &&
    !offers.some(
      (o) => o.country === 'UK' && o.retailer === p.retailer && isSellerPriceUrl(o.url),
    )
  )
    offers.push({
      retailer: p.retailer,
      country: 'UK',
      currency: 'GBP',
      price: p.price,
      url: p.source,
      checked: p.priceChecked ?? p.checked,
    });
  return latestLinkedPrices([...cataloguePriceObservations(p, offers), ...(p.observations ?? [])]);
}
function productOffers(p: Product, prices = productPrices(p)): PriceOffer[] {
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
function ProductOfferList({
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
function ProductDetail({
  p,
  watched,
  onBack,
  onWatch,
  alert,
  setAlert,
}: {
  p: Product;
  watched: boolean;
  onBack: () => void;
  onWatch: () => void;
  alert: boolean;
  setAlert: (v: boolean) => void;
}) {
  const [condition, setCondition] = useState('New / sealed');
  const prices = productPrices(p);
  const officialPrice = prices.find((row) => row.sourceType === 'official-rrp');
  const ukAsk = prices.find(
    (row) =>
      row.marketId === 'UK' && row.seller === p.retailer && row.sourceType !== 'official-rrp',
  );
  const hkAsk =
    prices.find((row) => row.marketId === 'HK' && row.seller === 'HobbyDigi') ||
    prices.find((row) => row.marketId === 'HK');
  const twAsk = prices.find((row) => row.marketId === 'TW' && row.seller === 'BidBuy4U');
  return (
    <section className="detail-page shell">
      <button className="back" onClick={onBack}>
        <ArrowLeft size={16} /> Back to catalogue
      </button>
      <div className="detail-top">
        <ProductArt product={p} />
        <div>
          <span className="cat-kicker">
            {p.theme} · SET {p.set}
          </span>
          <h1>{p.name}</h1>
          <p>
            {p.pieces ? p.pieces.toLocaleString() : 'Piece count not verified'}{' '}
            pieces · {p.age} ·{' '}
            {p.minifigs != null
              ? `${p.minifigs} figures`
              : 'Figure count not listed'}
          </p>
          <div className="detail-badges">
            <span className={`quality ${qualityClass(p.quality)}`}>
              <ShieldCheck size={12} />
              {p.quality}
            </span>
            <span>{p.status}</span>
            {p.checked && <span>Checked {p.checked}</span>}
            {p.officialAvailability && (
              <span>LEGO UK: {p.officialAvailability}</span>
            )}
            {p.officialAvailability && p.officialRrpChecked && (
              <span>LEGO UK checked {p.officialRrpChecked}</span>
            )}
          </div>
          <div className="detail-buttons">
            <button className={watched ? 'saved' : ''} onClick={onWatch}>
              <Bookmark size={17} fill={watched ? 'currentColor' : 'none'} />
              {watched ? 'Saved to watchlist' : 'Add to watchlist'}
            </button>
            <button onClick={() => setAlert(!alert)}>
              <Bell size={17} />
              {alert ? 'Demo alert active' : 'Create price alert'}
            </button>
          </div>
        </div>
        <div className="market-box">
          <small>FAIR-MARKET VALUE</small>
          <strong>Not verified</strong>
          <p>
            We need dated sold-price evidence before estimating value. Retailer
            asking prices and official RRP are not sold prices.
          </p>
          <span>
            <i /> No verified comparable sales recorded
          </span>
        </div>
      </div>
      {!!p.videos?.length && <ProductVideos key={p.set} p={p} />}
      <div className="detail-metrics">
        <PriceMetric label={officialPrice?.announcedLaunch ? announcedRrpLabel : 'Official UK price'} price={officialPrice} />
        <PriceMetric label="Current UK ask" price={ukAsk} />
        <PriceMetric
          label={
            hkAsk?.sourceType === 'marketplace-ask'
              ? 'Hong Kong marketplace ask'
              : 'Hong Kong retail'
          }
          price={hkAsk}
        />
        <PriceMetric label="Taiwan retail" price={twAsk} />
      </div>
      <div className="detail-grid">
        <div className="detail-panel wide">
          <div className="panel-title">
            <div>
              <h2>Price comparison</h2>
              <p>
                Prices are shown in each seller’s currency.
              </p>
            </div>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
            >
              <option>New / sealed</option>
              <option>Open box / complete</option>
              <option>Used / complete</option>
            </select>
          </div>
          <div className="comparison-table">
            <div className="comp-head">
              <span>Price type</span>
              <span>Source</span>
              <span>Country</span>
              <span>Price</span>
              <span>Shipping / VAT</span>
              <span>Confidence</span>
            </div>
            {productOffers(p, deduplicatePrices(prices)).map((o) => {
              const key = JSON.stringify([o.country, o.retailer, o.url]);
              return o.sourceType === 'official-rrp'
                ? <OfficialPriceRow key={key} offer={o} />
                : <OfferPriceRow key={key} offer={o} />;
            })}
          </div>
        </div>
        <div className="detail-panel evidence">
          <h2>Source & evidence</h2>
          <div className="evidence-row">
            <ShieldCheck />
            <span>
              <b>{p.quality}</b>
              <small>Check dates are shown per source where available.</small>
            </span>
          </div>
          <SourceLink href={p.source} target="_blank" rel="noreferrer">
            Open primary source <ExternalLink size={14} />
          </SourceLink>
          {p.officialRrpSource && (
            <SourceLink href={p.officialRrpSource} target="_blank" rel="noreferrer">
              {officialPrice?.announcedLaunch ? 'Open announced RRP source' : 'Open LEGO UK official price page'} <ExternalLink size={14} />
            </SourceLink>
          )}
          {p.announcementSource && (
            <SourceLink href={p.announcementSource} target="_blank" rel="noreferrer">
              Open announcement <ExternalLink size={14} />
            </SourceLink>
          )}
          {p.hkSource && (
            <SourceLink href={p.hkSource} target="_blank" rel="noreferrer">
              {p.hkPrice != null
                ? 'Open HobbyDigi listing'
                : 'Open Hong Kong product page'}{' '}
              <ExternalLink size={14} />
            </SourceLink>
          )}
          {p.twSource && p.twSource !== p.source && (
            <SourceLink href={p.twSource} target="_blank" rel="noreferrer">
              Open BidBuy4U listing <ExternalLink size={14} />
            </SourceLink>
          )}
          <dl>
            <div>
              <dt>Release date</dt>
              <dd>{p.release}</dd>
            </div>
            <div>
              <dt>HK availability</dt>
              <dd>
                {p.hkAvailability ||
                  (p.offers?.some((o) => o.country === 'HK')
                    ? 'Carousell asking price listed; confirm stock with seller'
                    : 'Price not verified')}
              </dd>
            </div>
            <div>
              <dt>TW availability</dt>
              <dd>{p.twAvailability || 'Price not verified'}</dd>
            </div>
            <div>
              <dt>Notes</dt>
              <dd>{p.notes || 'No source conflict observed.'}</dd>
            </div>
          </dl>
        </div>
      </div>
      <MarketPricePanel prices={prices} />
      <div className="detail-grid">
        <div className="detail-panel chart-panel">
          <div className="panel-title">
            <div>
              <h2>Price history</h2>
              <p>Historical observations only</p>
            </div>
          </div>
          <PriceHistoryChart setNumber={p.set} records={[...(p.observations ?? []), ...(p.officialHistory ?? [])]} />
        </div>
        <div className="detail-panel release-panel">
          <h2>Release intelligence</h2>
          <dl>
            <div>
              <dt>Release status</dt>
              <dd>{p.status}</dd>
            </div>
            <div>
              <dt>General release</dt>
              <dd>{p.release}</dd>
            </div>
            <div>
              <dt>Official exclusive</dt>
              <dd>{p.exclusive ? 'Yes' : 'Not confirmed'}</dd>
            </div>
            <div>
              <dt>UK availability</dt>
              <dd>{ukAsk || officialPrice ? 'Price verified' : 'Needs verification'}</dd>
            </div>
            <div>
              <dt>Hong Kong</dt>
              <dd>
                {hkAsk?.availability || (hkAsk ? 'Asking price recorded' : 'Price not verified')}
              </dd>
            </div>
            <div>
              <dt>Taiwan</dt>
              <dd>
                {twAsk?.availability || (twAsk ? 'Asking price recorded' : 'Price not verified')}
              </dd>
            </div>
          </dl>
          <span className="needs">
            <Info size={14} /> Retailer stock and prices can change after the
            check date.
          </span>
        </div>
      </div>
    </section>
  );
}
function OfficialPriceRow({ offer }: { offer: PriceOffer }) {
  return (
    <div className="comp-row">
      <b>{offer.announcedLaunch ? announcedRrpLabel : 'Official RRP'}</b>
      <span>
        <SourceLink href={offer.url} target="_blank" rel="noreferrer">
          {offer.retailer} <ExternalLink size={12} />
        </SourceLink>
        <small>
          {offer.checked ? `Checked ${offer.checked}` : 'Check date not recorded'}
        </small>
      </span>
      <span>{offer.country === 'UK' ? '🇬🇧 UK' : offer.country}</span>
      <strong>{formatPrice(offer.price, offer.currency)}</strong>
      <span>
        {offer.announcedLaunch ? <small>Launch {offer.announcedLaunch}</small> : (
          <>
            Shipping unconfirmed<small>VAT included where stated</small>
            {offer.availability && <small>{offer.availability}</small>}
          </>
        )}
      </span>
      <span className="confidence high">High</span>
    </div>
  );
}
function SourceLink({ href, children, ...props }: import('react').ComponentProps<'a'>) {
  return isSourceUrl(href) ? <a href={href} {...props}>{children}</a> : null;
}
function OfferPriceRow({ offer }: { offer: PriceOffer }) {
  const formatted = new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: offer.currency,
    minimumFractionDigits: offer.currency === 'HKD' ? 0 : 2,
    maximumFractionDigits: offer.currency === 'HKD' ? 0 : 2,
  }).format(offer.price);
  return (
    <div className="comp-row">
      <b>
        {offer.country === 'HK' ? 'Hong Kong asking price' : 'Retailer asking'}
      </b>
      <span>
        <SourceLink href={offer.url} target="_blank" rel="noreferrer">
          {offer.retailer} <ExternalLink size={12} />
        </SourceLink>
        <small>
          {offer.checked
            ? `Checked ${offer.checked}`
            : 'Check date not recorded'}
        </small>
      </span>
      <span>{offer.country}</span>
      <strong>{formatted}</strong>
      <span>
        {offer.availability || 'Shipping unconfirmed'}
        <small>Asking price · not a completed sale</small>
      </span>
      <span className="confidence">Medium</span>
    </div>
  );
}
function PriceMetric({ label, price }: { label: string; price?: PriceRecord }) {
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
function FilterChecks({ title, labels }: { title: string; labels: string[] }) {
  return (
    <fieldset>
      <legend>{title}</legend>
      {labels.map((x) => (
        <label className="check" key={x}>
          <input type="checkbox" />
          <span>{x}</span>
        </label>
      ))}
    </fieldset>
  );
}
function Summary({
  n,
  label,
  warn,
}: {
  n: string;
  label: string;
  warn?: boolean;
}) {
  return (
    <div className={warn ? 'warn' : ''}>
      <strong>{n}</strong>
      <span>{label}</span>
    </div>
  );
}
function LoadingState() {
  return (
    <output className="state catalogue-loading">
      <span className="spinner" />
      <span>Loading the full catalogue…</span>
    </output>
  );
}
function ErrorState({ retry }: { retry: () => void }) {
  return (
    <div className="state">
      <Info />
      <h3>The full catalogue could not load</h3>
      <button onClick={retry}>Try again</button>
    </div>
  );
}
function EmptyState({ clear }: { clear: () => void }) {
  return (
    <div className="state">
      <PackageSearch />
      <h3>No products match these filters</h3>
      <p>Try another set number, theme or release month.</p>
      <button onClick={clear}>Clear filters</button>
    </div>
  );
}
