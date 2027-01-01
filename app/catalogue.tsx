'use client';

import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import {
  Bell,
  ChevronRight,
  ExternalLink,
  Info,
  Menu,
  PackageSearch,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ChristmasPageSnow, SeasonalDecoration } from '@/components/seasonal-decoration';
import { ShopPicker } from '@/components/shop-picker';
import { SiteFooter } from '@/components/site-footer';
import { SiteHomeLink } from '@/components/site-home-link';
import { ProductCard, ProductArt, cardDiscount, cardPriceSortValue } from '@/components/product-card';
import { seasonalAccentStyle } from '@/lib/seasonal.mjs';
import { isReleased, londonCalendarDate, newReleases } from '@/lib/monthly-releases.mjs';
import { discountPercent } from '@/lib/deal-discount';
import { ukDiscount } from '@/lib/best-deals';
import { displayBuildDate } from '@/lib/display-date';
import { formatPrice } from '@/lib/format-price';
import { countPriceRanges, facetedShopGroups, matchesShopFilter } from '@/lib/shop-filter';
import { shopBestBuys, shopBestBuysHash, type ShopBestBuy } from '@/lib/shop-best-buys';
import type { Product } from './catalogue-types';
import type { CatalogueBootstrap, CatalogueIndex, FullCatalogue, RetirementIndex } from './catalogue-bootstrap';
import { catalogueQueryMatcher } from '@/lib/catalogue-search.mjs';
import { matchesCategoryQuery } from '@/lib/category-search.mjs';
import { categoryHref, categoryLabel, categorySearchTerms, matchesCategory } from './catalogue-categories';
import { setPath } from './set-path';
import { assetVersion, catalogueUrl, comparePricesLabel, retirementTrackerHash, retirementTrackerLabel, retirementUrl } from './catalogue-config';

const cataloguePreviewSize = 24;
const mobileThemes = [
  { category: 'Star Wars', thumbnail: 'star-wars' },
  { category: 'Technic', thumbnail: 'technic' },
  { category: 'Icons', thumbnail: 'icons' },
  { category: 'City', thumbnail: 'city' },
  { category: 'Art', thumbnail: 'art' },
  { category: 'Harry Potter', thumbnail: 'harry-potter' },
];

function mobileThemeImage(thumbnail: string, loading: 'eager' | 'lazy' = 'lazy') {
  return (
    <picture>
      <source media="(max-width: 760px)" srcSet={`/category-images/mobile-tiles/${thumbnail}.webp${assetVersion}`} />
      {/* oxlint-disable-next-line next/no-img-element -- Static mobile WebP with an inline desktop fallback. */}
      <img className="mobile-theme-thumbnail"
        src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
        alt="" width={160} height={160} loading={loading} decoding="async" />
    </picture>
  );
}

let catalogueRequest: Promise<CatalogueIndex> | undefined;
let retirementRequest: Promise<RetirementIndex> | undefined;

const retirementDateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

function loadCatalogue() {
  catalogueRequest ??= (async () => {
    try {
      const response = await fetch(catalogueUrl, { cache: 'no-cache' });
      if (!response.ok) throw new Error('Catalogue request failed');
      const data: CatalogueIndex = await response.json();
      if (!Array.isArray(data.products) || !data.products.length) {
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

function loadRetirement() {
  retirementRequest ??= (async () => {
    try {
      const response = await fetch(retirementUrl, { cache: 'no-cache' });
      if (!response.ok) throw new Error('Retirement request failed');
      const data: RetirementIndex = await response.json();
      if (!Array.isArray(data.retiringSoon) || !Array.isArray(data.alreadyRetired)) {
        throw new Error('Invalid retirement response');
      }
      return data;
    } catch (error) {
      retirementRequest = undefined;
      throw error;
    }
  })();
  return retirementRequest;
}

function productCount(count: number) {
  return `${count} ${count === 1 ? 'product' : 'products'}`;
}

function toggleSelection(list: string[], value: string) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

// LEGO UK's own sale or the best current UK price against LEGO's full price, whichever is larger.
const bestDiscounts = new WeakMap<Product, number>();
function bestDiscount(product: Product) {
  const known = bestDiscounts.get(product);
  if (known !== undefined) return known;
  const discount = Math.max(cardDiscount(product), ukDiscount(product, displayBuildDate));
  bestDiscounts.set(product, discount);
  return discount;
}

function pricePerPieceValue(product: Product) {
  const gbp = cardPriceSortValue(product);
  return Number.isFinite(gbp) && product.pieces && product.pieces > 0
    ? gbp / product.pieces
    : Infinity;
}

function catalogueFilter(
  query: string,
  theme: string,
  shops: string[],
  priceRanges: string[],
) {
  const matchesQuery = catalogueQueryMatcher(query);
  return (product: Product) =>
    matchesQuery(product) &&
    matchesCategory(product, theme) &&
    matchesShopFilter(product, shops, priceRanges);
}

// The full list is at the bottom of the homepage.
function scrollToCatalogue() {
  window.requestAnimationFrame(() => {
    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'instant' });
  });
}

// Each continuous run of studs forms one brick on a four-by-seven grid.
const yearDigits = {
  2: ['####', '...#', '...#', '####', '#...', '#...', '####'],
  0: ['####', '#..#', '#..#', '#..#', '#..#', '#..#', '####'],
  6: ['####', '#...', '#...', '####', '#..#', '#..#', '####'],
  7: ['####', '...#', '...#', '...#', '...#', '...#', '...#'],
};

function NewYearBanner() {
  return (
    <div className="new-year-banner" role="img" aria-label="2027 新年快樂 Happy New Year 2027">
      <div className="brick-year" aria-hidden="true">
        {([2, 0, 2, 6, 7] as const).map((digit, index) => (
          <div className="year-digit" key={index} data-digit={digit}>
            {yearDigits[digit].map((row, y) =>
              Array.from(row.matchAll(/#+/g), ({ index: x, 0: studs }) => {
                const delay = (6 - y) * 90 + x * 20;
                return (
                  <span
                    key={y * 4 + x}
                    style={{
                      gridRow: y + 1,
                      // Offset each stud equally along the diagonal of the 7.
                      translate: digit === 7 && y ? `${-y / 3}em 0` : undefined,
                      gridColumn: `${x + 1} / span ${studs.length}`,
                      animationDelay: digit === 6
                        ? `${delay + 360}ms, ${1950 + y * 30 + x * 20}ms`
                        : `${delay + (digit === 7 ? 2350 : index * 120)}ms`,
                    }}
                  />
                );
              })
            )}
          </div>
        ))}
      </div>
      <div className="year-greeting">
        <strong lang="zh-Hant">新年快樂</strong>
        <small>Happy New Year 2027</small>
      </div>
    </div>
  );
}

export default function Catalogue({ initial, version }: { initial: CatalogueBootstrap; version: string }) {
  const {
    total, themes, categoryCounts, popularCategories, shopGroups: initialShopGroups, priceRangeCounts: initialPriceRangeCounts,
    deals, categoryImages, seasonal, bestBuyShops, releaseCount,
  } = initial;
  const [today, setToday] = useState<string>();
  useEffect(() => {
    const update = () => setToday(londonCalendarDate());
    update();
    const timer = window.setInterval(update, 60_000);
    window.addEventListener('focus', update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', update);
    };
  }, []);
  const releases = useMemo(() => newReleases(initial.releases, today ?? initial.asOf), [initial.releases, initial.asOf, today]);
  const [fullCatalogue, setFullCatalogue] = useState<CatalogueIndex | null>(null);
  const [retirement, setRetirement] = useState<RetirementIndex | null>(null);
  const [retirementLoadFailed, setRetirementLoadFailed] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const products = fullCatalogue?.products ?? initial.products;
  const retry = () => {
    setLoadFailed(false);
    setRetirementLoadFailed(false);
    setLoadAttempt((attempt) => attempt + 1);
  };
  const [page, setPage] = useState<
    'catalogue' | 'watchlist' | 'retiring'
  >('catalogue');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [categoryQuery, setCategoryQuery] = useState('');
  const [theme, setTheme] = useState('All themes');
  const [sort, setSort] = useState('Newest release');
  const [showAll, setShowAll] = useState(false);
  const [filters, setFilters] = useState(false);
  const [selectedShops, setSelectedShops] = useState<string[]>([]);
  // Only the sets the one selected shop sells for the lowest price in its market.
  const [bestOnly, setBestOnly] = useState(false);
  const [expandedMarkets, setExpandedMarkets] = useState<string[]>([]);
  const [selectedPriceRanges, setSelectedPriceRanges] = useState<string[]>([]);
  const [watch, setWatch] = useState<string[]>([]);
  const [watchLoaded, setWatchLoaded] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pickingShop, setPickingShop] = useState(false);
  useEffect(() => {
    if (window.location.hash === retirementTrackerHash) {
      // oxlint-disable-next-line react/react-compiler -- The initial URL hash is only available after hydration.
      setPage('retiring');
    } else if (window.location.hash === '#watchlist') {
      setPage('watchlist');
    } else if (window.location.hash === '#catalogue') {
      // The page returns to the top while it loads, which undoes the browser's own jump.
      scrollToCatalogue();
    } else {
      const shop = bestBuyShops.find(({ name }) => shopBestBuysHash(name) === window.location.hash);
      if (!shop) return;
      setSelectedShops([shop.id]);
      setBestOnly(true);
      setSort('Highest discount');
      scrollToCatalogue();
    }
  }, [bestBuyShops]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      setPage('catalogue');
      window.requestAnimationFrame(() => {
        searchInputRef.current?.focus();
        searchInputRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  useEffect(() => {
    if (page !== 'retiring' && page !== 'watchlist') return;
    const previousTitle = document.title;
    document.title = page === 'retiring' ? `${retirementTrackerLabel} | ZoeBrick` : 'Your watchlist | ZoeBrick';
    return () => { document.title = previousTitle; };
  }, [page]);
  useEffect(() => {
    let mounted = true;
    const readWatchlist = () => {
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
    };
    const restoreWatchlist = (event: PageTransitionEvent) => {
      if (event.persisted) readWatchlist();
    };
    queueMicrotask(readWatchlist);
    window.addEventListener('pageshow', restoreWatchlist);
    return () => {
      mounted = false;
      window.removeEventListener('pageshow', restoreWatchlist);
    };
  }, []);
  useEffect(() => {
    if (!watchLoaded) return;
    try { localStorage.setItem('brickscout.watchlist', JSON.stringify(watch)); }
    catch { /* Keep the in-memory watchlist usable when storage is unavailable. */ }
  }, [watch, watchLoaded]);
  const hasSidebarFilters = selectedShops.length > 0 || selectedPriceRanges.length > 0;
  const catalogueFiltering = Boolean(query.trim()) || theme !== 'All themes';
  const needsFull = catalogueFiltering || hasSidebarFilters || sort !== 'Newest release' || showAll;
  const isCatalogueRequested = needsFull || filters || page === 'watchlist' || page === 'retiring' || (alertsOpen && watch.length > 0);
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
  useEffect(() => {
    if (page !== 'retiring' || retirement) return;
    let active = true;
    loadRetirement().then(
      (data) => { if (active) setRetirement(data); },
      () => { if (active) setRetirementLoadFailed(true); },
    );
    return () => { active = false; };
  }, [page, retirement, loadAttempt]);
  const retirementCards = useMemo<FullCatalogue['bricksetRetiring'] | null>(() => {
    if (!retirement || !fullCatalogue) return null;
    const bySet = new Map(fullCatalogue.products.map((product) => [product.set, product]));
    const join = (cards: RetirementIndex['retiringSoon']) => cards.flatMap(({ set, ...date }) => {
      const product = bySet.get(set);
      return product ? [{ product, ...date }] : [];
    });
    return {
      ...retirement,
      retiringSoon: join(retirement.retiringSoon),
      alreadyRetired: join(retirement.alreadyRetired),
    };
  }, [retirement, fullCatalogue]);
  const searchMatches = useMemo(
    () => products.filter(catalogueFilter(query, theme, [], [])),
    [products, query, theme],
  );
  const shopGroups = useMemo(
    () => (fullCatalogue ? facetedShopGroups(initialShopGroups, searchMatches, selectedPriceRanges) : initialShopGroups),
    [fullCatalogue, initialShopGroups, searchMatches, selectedPriceRanges],
  );
  const priceRangeCounts = useMemo(
    () => (fullCatalogue ? countPriceRanges(searchMatches, selectedShops) : initialPriceRangeCounts),
    [fullCatalogue, initialPriceRangeCounts, searchMatches, selectedShops],
  );
  const bestShop = selectedShops.length === 1
    ? shopGroups.flatMap(({ market, shops }) => shops.map((shop) => ({ ...shop, market: market.id === 'UK' ? 'UK' : market.name })))
      .find(({ id }) => id === selectedShops[0])
    : undefined;
  const bestShopId = bestOnly ? bestShop?.id : undefined;
  const bestBuys = useMemo(
    () => (bestShopId && fullCatalogue
      ? new Map(shopBestBuys(searchMatches, bestShopId, displayBuildDate, today).map((buy) => [buy.product.set, buy]))
      : undefined),
    [bestShopId, fullCatalogue, searchMatches, today],
  );
  const visible = useMemo(() => {
    let list = searchMatches.filter((product) => matchesShopFilter(product, selectedShops, selectedPriceRanges));
    if (bestBuys) list = list.filter(({ set }) => bestBuys.has(set));
    if (sort === 'Lowest current price') {
      const price = (product: Product) => bestBuys?.get(product.set)?.amount ?? cardPriceSortValue(product);
      list = [...list].sort((a, b) => price(a) - price(b));
    }
    if (sort === 'Highest discount' && bestBuys) {
      const order = new Map([...bestBuys.keys()].map((set, index) => [set, index]));
      list = [...list].sort((a, b) => order.get(a.set)! - order.get(b.set)!);
    } else if (sort === 'Highest discount')
      list = [...list].sort((a, b) => bestDiscount(b) - bestDiscount(a));
    if (sort === 'Most pieces')
      list = [...list].sort((a, b) => (b.pieces ?? 0) - (a.pieces ?? 0));
    if (sort === 'Best price per piece')
      list = [...list].sort((a, b) => pricePerPieceValue(a) - pricePerPieceValue(b));
    if (sort === 'Highest data confidence')
      list = [...list].sort(
        (a, b) =>
          (b.official ? 2 : b.quality === 'Cross-checked' ? 1 : 0) -
          (a.official ? 2 : a.quality === 'Cross-checked' ? 1 : 0),
      );
    return list;
  }, [searchMatches, selectedShops, selectedPriceRanges, sort, bestBuys]);
  const clearCatalogueFilters = () => {
    setTheme('All themes');
    setQuery('');
    setSelectedShops([]);
    setSelectedPriceRanges([]);
    setBestOnly(false);
  };
  const showBestBuys = (id: string) => {
    clearCatalogueFilters();
    setSelectedShops([id]);
    setBestOnly(true);
    setSort('Highest discount');
    setShowAll(false);
    scrollToCatalogue();
  };
  const watchedDeals = useMemo(
    () => products.filter((product) => watch.includes(product.set) && cardDiscount(product) > 0),
    [products, watch],
  );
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
            'Search the visible ZoeBrick LEGO catalogue by set number, name or theme.',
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
              matches: products.filter(catalogueFilter(q, theme, selectedShops, selectedPriceRanges)).length,
            };
          },
        },
        { signal: a.signal },
      ),
    ).catch(() => undefined);
    return () => a.abort();
  }, [theme, selectedShops, selectedPriceRanges]);
  const goHome = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    setPage('catalogue');
    clearCatalogueFilters();
    setCategoryQuery('');
    setSort('Newest release');
    setShowAll(false);
    setFilters(false);
    setAlertsOpen(false);
    setMenuOpen(false);
    if (window.location.hash || window.location.search) {
      window.history.replaceState(window.history.state, '', '/');
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };
  const showPage = (next: typeof page) => {
    setPage(next);
    setMenuOpen(false);
  };
  const showAllSets = () => {
    showPage('catalogue');
    clearCatalogueFilters();
    scrollToCatalogue();
  };
  const toggleWatch = (set: string) =>
    setWatch((w) =>
      w.includes(set) ? w.filter((x) => x !== set) : [...w, set],
    );
  const isCategorySearch = Boolean(categoryQuery.trim());
  const categoryTiles = isCategorySearch
    ? themes.filter((category) => matchesCategoryQuery(categorySearchTerms(category), categoryQuery))
    : popularCategories;
  const categoryTile = (category: string, index: number) => {
    const prioritize = !isCategorySearch && index === 0;
    // A new theme has no thumbnail until the category images are rebuilt.
    const image = Object.hasOwn(categoryImages, category) ? categoryImages[category] : undefined;
    return (
      <a key={category} href={categoryHref(category)}>
        {image && (
          // Thumbnails are already resized and encoded as static WebP assets.
          // oxlint-disable-next-line next/no-img-element
          <img src={image.path + assetVersion} alt={image.name}
            width={image.width} height={image.height}
            loading={prioritize ? "eager" : "lazy"} fetchPriority={prioritize ? "high" : undefined} />
        )}
        <span>{categoryLabel(category)}</span>
        <b>{categoryCounts[category]}</b>
      </a>
    );
  };
  return (
    <main className="catalogue-app">
      {seasonal.filter(({ id }) => id === 'christmas').map(({ id, active }) => (
        <ChristmasPageSnow key={id} active={active} />
      ))}
      <header className="catalogue-header">
        <SiteHomeLink onClick={goHome} />
        <nav id="header-nav" className={menuOpen ? 'menu-open' : ''}>
          <button
            className={page === 'catalogue' ? 'active' : ''}
            onClick={showAllSets}
          >
            All sets
          </button>
          {/* oxlint-disable-next-line next/no-html-link-for-pages -- Built by the static page generator. */}
          <a href="/categories/">Categories</a>
          {/* oxlint-disable-next-line next/no-html-link-for-pages -- Built by the static page generator. */}
          <a href="/seasonal/">Seasonal</a>
          <button
            className={page === 'retiring' ? 'active' : ''}
            onClick={() => showPage('retiring')}
          >
            {retirementTrackerLabel}
          </button>
          {/* oxlint-disable-next-line next/no-html-link-for-pages -- Built by the static page generator. */}
          <a href="/compare-prices/">{comparePricesLabel}</a>
          <button
            className={page === 'watchlist' ? 'active' : ''}
            onClick={() => showPage('watchlist')}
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
            {watch.length === 0 ? (
              <p>Your watchlist is empty. Save sets to track active UK discounts here.</p>
            ) : !fullCatalogue ? (
              <p>Checking active discounts for your {watch.length} saved {watch.length === 1 ? 'set' : 'sets'}…</p>
            ) : watchedDeals.length === 0 ? (
              <p>Watching {watch.length} {watch.length === 1 ? 'set' : 'sets'} — no active UK sale discounts recorded today.</p>
            ) : (
              <>
                <p>{watchedDeals.length} saved {watchedDeals.length === 1 ? 'set has' : 'sets have'} an active UK discount:</p>
                <ul className="alerts-list">
                  {watchedDeals.map((deal) => (
                    <li key={deal.set}>
                      <a href={setPath(deal)}>{deal.name}</a>
                      <span>−{cardDiscount(deal)}%</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </header>
      {page === 'catalogue' && (
        <>
          <section className="catalogue-hero">
            <div className="shell">
              <NewYearBanner />
              <h1>Compare LEGO set prices</h1>
              <p>Search by set number or name to compare prices from different sellers.</p>
              <form onSubmit={(e) => e.preventDefault()}>
                <Search size={20} />
                <input
                  ref={searchInputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Set number or name, e.g. Mona Lisa"
                  aria-label="Search catalogue"
                />
                <kbd>⌘ K</kbd>
              </form>
              {bestBuyShops.length > 0 && (
                <button type="button" className="hero-shop" aria-haspopup="dialog" onClick={() => setPickingShop(true)}>
                  <picture>
                    <source media="(max-width: 760px)" srcSet="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" />
                    {/* oxlint-disable-next-line next/no-img-element -- Static WebP that phones do not download. */}
                    <img src={`/category-images/shop-hero.webp${assetVersion}`} alt="" width={640} height={443} decoding="async" />
                  </picture>
                  <span>In a shop? Find its best buys</span>
                </button>
              )}
            </div>
          </section>
          {!catalogueFiltering && (
            <nav className="mobile-theme-nav" aria-label="Themes">
              <ul>
                {bestBuyShops.length > 0 && (
                  <li>
                    <button type="button" aria-haspopup="dialog" onClick={() => setPickingShop(true)}>
                      {mobileThemeImage('in-a-shop', 'eager')}
                      <span>In a shop?</span>
                    </button>
                  </li>
                )}
                {mobileThemes.map(({ category, thumbnail }, index) => (
                  <li key={category}>
                    <a href={categoryHref(category)}>
                      {mobileThemeImage(thumbnail, index < 4 ? 'eager' : 'lazy')}
                      <span>{categoryLabel(category)}</span>
                    </a>
                  </li>
                ))}
                <li>
                  <button type="button" onClick={() => setPage('retiring')}>
                    {mobileThemeImage('retirement-tracker')}
                    <span>{retirementTrackerLabel}</span>
                  </button>
                </li>
                <li>
                  {/* oxlint-disable-next-line next/no-html-link-for-pages -- Built by the static page generator. */}
                  <a href="/categories/">
                    {mobileThemeImage('all-themes')}
                    <span>All categories</span>
                  </a>
                </li>
              </ul>
            </nav>
          )}
          {pickingShop && (
            <ShopPicker shops={bestBuyShops} onChoose={showBestBuys} onClose={() => setPickingShop(false)} />
          )}
          {!catalogueFiltering && (
            <BestDeals
              deals={deals}
              today={today}
              decoration={seasonal.map(({ id, active, accents }) => (
                <SeasonalDecoration key={id} id={id} active={active} accents={accents} />
              ))}
            />
          )}
          {!catalogueFiltering && seasonal.map(({ id, title, active, accents, copy, path, count, products }) => (
            <section key={id} className="seasonal-feature shell" aria-labelledby={id + '-feature-heading'}
              data-seasonal-surface={id} data-seasonal-default={active ? 'on' : 'off'}
              style={seasonalAccentStyle(accents) as React.CSSProperties}>
              <div className="category-heading">
                <div>
                  <h2 id={id + '-feature-heading'}>{copy.title}</h2>
                  <p>{copy.description}</p>
                  <a href={path}>See all {count} {title} sets <span aria-hidden="true">→</span></a>
                </div>
              </div>
              <div className="product-grid">
                {products.map((p) => (
                  <ProductCard key={p.set} p={p} watched={watch.includes(p.set)} onWatch={() => toggleWatch(p.set)} />
                ))}
              </div>
            </section>
          ))}
          {!catalogueFiltering && (
            <section className="category-directory shell" id="categories">
              <div className="category-heading">
                <div>
                  <h2>Browse categories</h2>
                </div>
              </div>
              <search aria-label="Category search">
                <form
                  className="category-search"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (categoryTiles[0]) window.location.assign(categoryHref(categoryTiles[0]));
                  }}
                >
                  <label htmlFor="home-category-query">Search categories</label>
                  <input
                    id="home-category-query"
                    type="search"
                    value={categoryQuery}
                    onChange={(event) => setCategoryQuery(event.target.value)}
                    aria-controls="home-category-results"
                  />
                  <output htmlFor="home-category-query">{categoryTiles.length ? '' : 'No categories match.'}</output>
                </form>
              </search>
              <div className={isCategorySearch ? 'category-grid' : 'category-grid category-grid-default'} id="home-category-results">
                {categoryTiles.map(categoryTile)}
              </div>
              {/* oxlint-disable-next-line next/no-html-link-for-pages -- Built by the static page generator. */}
              <a className="all-categories-link" href="/categories/">All categories ({themes.length - 1})</a>
            </section>
          )}
          {!catalogueFiltering && releases.length > 0 && (
            <section className="new-releases shell" aria-labelledby="new-releases-heading">
              <div className="category-heading">
                <div>
                  <h2 id="new-releases-heading">New releases</h2>
                  <p>{releaseCount} announced and just-released sets, coming soonest first.</p>
                  {/* oxlint-disable-next-line next/no-html-link-for-pages -- Built by the static page generator. */}
                  <a href="/new-releases/">See all new releases <span aria-hidden="true">→</span></a>
                </div>
              </div>
              <div id="new-release-cards" className="product-grid">
                {releases.map((p: Product) => (
                  <ProductCard
                    key={p.set}
                    p={p}
                    release={{ released: isReleased(p, today ?? initial.asOf) }}
                    watched={watch.includes(p.set)}
                    onWatch={() => toggleWatch(p.set)}
                  />
                ))}
              </div>
              <a className="view-catalogue-link" href="#catalogue">
                View catalogue ↓
              </a>
            </section>
          )}

          <section className="catalogue-shell shell" id="catalogue">
            <div className="catalogue-top">
              <div>
                <h2>{bestShopId && bestShop ? `Best buys at ${bestShop.name}` : 'All LEGO sets'}</h2>
                <p>{!fullCatalogue && needsFull ? 'Full catalogue' : productCount(visibleCount ?? visible.length)}</p>
              </div>
              <div>
                <button
                  className="filters-button"
                  type="button"
                  aria-expanded={filters}
                  onClick={() => setFilters((open) => !open)}
                >
                  <SlidersHorizontal size={16} /> Filters
                </button>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort products"
                >
                  <option>Newest release</option>
                  <option>Lowest current price</option>
                  <option>Highest discount</option>
                  <option>Most pieces</option>
                  <option>Best price per piece</option>
                  <option>Highest data confidence</option>
                </select>
              </div>
            </div>
            {bestShop && (
              <div className="shop-best-toggle">
                <button type="button" aria-pressed={bestOnly} onClick={() => {
                  setBestOnly(!bestOnly);
                  setSort(bestOnly ? 'Newest release' : 'Highest discount');
                }}>
                  {bestOnly ? `Show everything at ${bestShop.name}` : `Show only the best buys at ${bestShop.name}`}
                </button>
                {bestOnly && (
                  <p>Sets below LEGO’s full price where no other {bestShop.market} shop we track is cheaper. Prices in store can differ, so check the shelf price and stock.</p>
                )}
              </div>
            )}
            <div className="catalogue-body">
              <aside className={filters ? 'open' : ''}>
                <button
                  className="close-filters"
                  aria-label="Close filters"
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
                      <option key={t} value={t}>{categoryLabel(t)}</option>
                    ))}
                  </select>
                </label>
                <fieldset>
                  <legend>Shop</legend>
                  {shopGroups.map(({ market, shops }) => {
                    const expanded = expandedMarkets.includes(market.id);
                    const headingId = `shop-filter-${market.id}-heading`;
                    const listId = `shop-filter-${market.id}-list`;
                    return (
                      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- Label subgroups within the existing Shop fieldset.
                      <div className="shop-filter-market" key={market.id} role="group" aria-labelledby={headingId}>
                        <h4 className="shop-filter-heading" id={headingId}>{market.name}</h4>
                        <div id={listId}>
                          {shops.map(({ id, name, count }, index) => {
                            const checked = selectedShops.includes(id);
                            if (!expanded && index >= 5 && !checked) return null;
                            const unavailable = count === 0 && !checked;
                            return (
                              <label className={unavailable ? 'check check-empty' : 'check'} key={id}>
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  disabled={unavailable}
                                  onChange={() => setSelectedShops((prev) => toggleSelection(prev, id))}
                                />
                                <span>{name}</span>
                                <span className="shop-filter-count">{count.toLocaleString('en-GB')}</span>
                              </label>
                            );
                          })}
                        </div>
                        {shops.length > 5 && (
                          <button
                            className="clear"
                            type="button"
                            aria-expanded={expanded}
                            aria-controls={listId}
                            onClick={() => setExpandedMarkets((prev) => toggleSelection(prev, market.id))}
                          >
                            {expanded ? 'Show less' : 'Show more'}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </fieldset>
                <FilterChecks
                  title="Price range"
                  options={priceRangeCounts}
                  selected={selectedPriceRanges}
                  onToggle={(value) => setSelectedPriceRanges((prev) => toggleSelection(prev, value))}
                />
                <button
                  className="clear"
                  type="button"
                  onClick={clearCatalogueFilters}
                >
                  Clear all filters
                </button>
              </aside>
              <div className="products-area">
                {!fullCatalogue && needsFull ? (
                  loadFailed ? <ErrorState retry={retry} /> : <LoadingState />
                ) : visible.length === 0 ? (
                  <EmptyState clear={clearCatalogueFilters} />
                ) : (
                  <>
                    <div className={needsFull ? "product-grid" : "product-grid catalogue-preview"}>
                      {(showAll ? visible : visible.slice(0, needsFull ? 60 : cataloguePreviewSize)).map((p) => (
                        <ProductCard
                          key={p.set}
                          p={p}
                          discount={bestBuys?.get(p.set)?.discount ?? (sort === 'Highest discount' ? bestDiscount(p) : undefined)}
                          retirementNote={bestBuyNote(bestBuys?.get(p.set))}
                          watched={watch.includes(p.set)}
                          onWatch={() => toggleWatch(p.set)}
                        />
                      ))}
                    </div>
                    {!showAll && (visibleCount ?? visible.length) > (needsFull ? 60 : cataloguePreviewSize) && (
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
        </>
      )}
      {page === 'retiring' && !retirementCards && (
        <section className="shell watchlist-page">
          {loadFailed || retirementLoadFailed ? <ErrorState retry={retry} /> : <LoadingState />}
        </section>
      )}
      {page === 'retiring' && retirementCards && (
        <RetiringTab data={retirementCards} watch={watch} onWatch={toggleWatch} />
      )}
      {page === 'watchlist' && (
        <section className="shell watchlist-page">
          <div className="page-heading">
            <span className="cat-kicker">SAVED SETS</span>
            <h1>Your watchlist</h1>
            <p>{watch.length} {watch.length === 1 ? 'set' : 'sets'} with price movement and release status.</p>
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
                />
              ))}
          </div>
          )}
          {fullCatalogue && watchLoaded && watch.length === 0 && (
            <EmptyState clear={() => setPage('catalogue')} />
          )}
        </section>
      )}
      <SiteFooter version={version} />
    </main>
  );
}

function bestBuyNote(buy?: ShopBestBuy) {
  if (!buy) return undefined;
  const { amount, currency, fullPrice, next } = buy;
  const other = !next ? '' : next.amount === amount
    ? ` · Same price at ${next.seller}` : ` · Next: ${formatPrice(next.amount, next.currency)} at ${next.seller}`;
  return `${formatPrice(amount, currency)} here · LEGO’s full price ${formatPrice(fullPrice, currency)}${other}`;
}

function RetiringTab(props: Parameters<typeof BricksetRetirement>[0]) {
  const { data } = props;
  return (
    <section className="shell watchlist-page">
      <div className="page-heading">
        <h1>{retirementTrackerLabel}</h1>
        <p>{data.uniqueSetCount.toLocaleString('en-GB')} unique sets across upcoming and past retirements</p>
        <p>
          Browse upcoming and past LEGO set retirements using Brickset exit dates
          {data.fetchedAt && ` as of ${retirementDateFormat.format(new Date(data.fetchedAt))}`}.
        </p>
      </div>
      <BricksetRetirement {...props} />
    </section>
  );
}

const retirementPageSize = 24;
const retirementMonthFormat = new Intl.DateTimeFormat('en-GB', {
  month: 'short', year: 'numeric', timeZone: 'UTC',
});

function BricksetRetirement({
  data,
  watch,
  onWatch,
}: {
  data: FullCatalogue['bricksetRetiring'];
  watch: string[];
  onWatch: (set: string) => void;
}) {
  const [upcomingLimit, setUpcomingLimit] = useState(retirementPageSize);
  const [retiredLimit, setRetiredLimit] = useState(retirementPageSize);
  const groups = [
    {
      id: 'brickset-retiring',
      heading: 'Retiring soon',
      dateLabel: 'Retiring',
      cards: data.retiringSoon,
      limit: upcomingLimit,
      setLimit: setUpcomingLimit,
      showUkAvailability: true,
      empty: 'No tracked sets have a Brickset exit date in the upcoming window.',
    },
    {
      id: 'brickset-retired',
      heading: 'Already retired',
      dateLabel: 'Retired',
      cards: data.alreadyRetired,
      limit: retiredLimit,
      setLimit: setRetiredLimit,
      empty: 'No tracked sets have a past Brickset exit date in this snapshot.',
    },
  ];
  return groups.map(({ id, heading, dateLabel, cards, limit, setLimit, showUkAvailability, empty }) => (
    <section key={id} aria-labelledby={id + '-heading'}>
      <div className="retirement-notice">
        <h2 id={id + '-heading'}><b>{heading} ({cards.length})</b></h2>
        <a className="data-source-link" href={data.sourceUrl} target="_blank" rel="noreferrer">
          Retirement dates from Brickset <ExternalLink size={14} />
        </a>
        {data.fetchedAt && <> as of {retirementDateFormat.format(new Date(data.fetchedAt))}</>}
        <span className="retirement-source-note">
          {data.fetchedAt ? 'Exit dates are Brickset’s estimates and LEGO may change them.' : 'Brickset data has yet to be synced.'}
        </span>
        {data.fetchedAt && cards.length === 0 && <p>{empty}</p>}
      </div>
      {cards.length > 0 && (
        <div id={id + '-cards'} className="product-grid">
          {cards.slice(0, limit).map(({ product, exitDate, noLongerSoldByLegoUk }) => (
            <ProductCard
              key={product.set}
              p={product}
              retirementNote={`${dateLabel}: ${retirementMonthFormat.format(new Date(exitDate))} (Brickset)`}
              noLongerSoldByLegoUk={showUkAvailability && noLongerSoldByLegoUk}
              watched={watch.includes(product.set)}
              onWatch={() => onWatch(product.set)}
            />
          ))}
        </div>
      )}
      {limit < cards.length && (
        <button
          className="clear retirement-show-more"
          type="button"
          aria-controls={id + '-cards'}
          onClick={() => setLimit((current) => current + retirementPageSize)}
        >
          Show more
        </button>
      )}
    </section>
  ));
}

const dealDay = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

// Intl's formatRange uses different spaces in Node and browsers, which breaks hydration.
function checkedDates(deals: { checked: string }[]) {
  const days = deals.map(({ checked }) => checked).sort((a, b) => a.localeCompare(b));
  const first = days[0];
  const last = days[days.length - 1];
  const end = dealDay.format(new Date(last));
  if (first === last) return end;
  return first.slice(0, 7) === last.slice(0, 7)
    ? `${Number(first.slice(8))}–${end}`
    : `${dealDay.format(new Date(first))} – ${end}`;
}

function BestDeals({ deals, today, decoration }: {
  deals: CatalogueBootstrap['deals'];
  today?: string;
  decoration: ReactNode;
}) {
  // Hide a deal once its price check is a week old, even if the site was not rebuilt.
  const current = deals.filter(({ until }) => !today || today <= until);
  if (!current.length) return null;
  return (
    <section className="best-deals" aria-labelledby="best-deals-heading">
      {decoration}
      <div className="shell">
        <div className="best-deals-heading">
          <h2 id="best-deals-heading">Best LEGO deals right now</h2>
          <p>Biggest UK savings on LEGO’s full price · checked {checkedDates(current)}</p>
          {/* oxlint-disable-next-line next/no-html-link-for-pages -- Built by the static page generator. */}
          <a href="/deals/">See all UK deals <span aria-hidden="true">→</span></a>
        </div>
        <ul className={current.length === 1 ? 'best-deals-single' : undefined}>
          {current.map(({ product, amount, fullPrice, seller }, index) => {
            const percent = discountPercent({ amount, fullPrice });
            return (
              <li key={product.set}>
                <a href={setPath(product)}>
                  <ProductArt product={product} loading="eager" fetchPriority={index === 0 ? 'high' : undefined} />
                  <div className="best-deal-copy">
                    <span className="best-deal-discount">{percent}% off</span>
                    <h3>{product.name.replace(/^Lego \d+ /, '')}</h3>
                    <p className="best-deal-set">{product.theme} · {product.set}</p>
                    <p className="best-deal-price">
                      <strong>{formatPrice(amount, 'GBP')}</strong>
                      <span>at {seller}</span>
                    </p>
                    <p className="best-deal-saving">
                      LEGO’s full price {formatPrice(fullPrice, 'GBP')} · save {formatPrice(fullPrice - amount, 'GBP')}
                    </p>
                    <span className="best-deal-action">Compare prices <ChevronRight size={16} /></span>
                  </div>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
function FilterChecks({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string;
  options: { label: string; count: number }[];
  selected: string[];
  onToggle: (label: string) => void;
}) {
  return (
    <fieldset>
      <legend>{title}</legend>
      {options.map(({ label, count }) => {
        const checked = selected.includes(label);
        const unavailable = count === 0 && !checked;
        return (
          <label className={unavailable ? 'check check-empty' : 'check'} key={label}>
            <input
              type="checkbox"
              checked={checked}
              disabled={unavailable}
              onChange={() => onToggle(label)}
            />
            <span>{label}</span>
            <span className="shop-filter-count">{count.toLocaleString('en-GB')}</span>
          </label>
        );
      })}
    </fieldset>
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
