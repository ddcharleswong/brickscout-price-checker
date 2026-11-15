import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Price changelog | BrickScout',
  description:
    'Dated, source-backed updates to BrickScout LEGO prices across Hong Kong and Taiwan.',
};

const panelStyle = {
  background: 'var(--card)',
  border: '1px solid var(--line)',
  borderRadius: 14,
  padding: 24,
  marginBottom: 16,
};

const bodyStyle = {
  color: 'var(--muted)',
  fontSize: 16,
  lineHeight: 1.65,
};

const sourceLinkStyle = {
  color: 'var(--blue)',
  fontWeight: 750,
  textDecoration: 'none',
};

export default function ChangelogPage() {
  return (
    <main className="shell" style={{ paddingBlock: 42, maxWidth: 900 }}>
      <Link
        className="back"
        href="/"
        style={{ fontSize: 14, marginBottom: 24 }}
      >
        ← Back to BrickScout
      </Link>

      <header style={{ marginBottom: 28 }}>
        <p
          style={{
            color: 'var(--blue)',
            fontSize: 12,
            fontWeight: 850,
            letterSpacing: '.12em',
            marginBottom: 8,
          }}
        >
          PRICE DATA UPDATES
        </p>
        <h1
          style={{
            color: 'var(--ink)',
            fontSize: 'clamp(34px, 6vw, 48px)',
            letterSpacing: '-.045em',
            lineHeight: 1.05,
            margin: 0,
          }}
        >
          Price changelog
        </h1>
        <p style={bodyStyle}>
          Dated price observations are shown with their market, seller, source
          link and availability evidence. They are snapshots, not a live feed;
          prices and stock can change after the recorded check date.
        </p>
      </header>

      <article style={panelStyle}>
        <p
          style={{
            color: 'var(--blue)',
            fontSize: 13,
            fontWeight: 850,
            margin: '0 0 8px',
          }}
        >
          14 November 2026
        </p>
        <h2 style={{ color: 'var(--ink)', fontSize: 24, margin: '0 0 12px' }}>
          Hong Kong and Taiwan official-store price observations
        </h2>
        <p style={bodyStyle}>
          Added 230 dated observations to the catalogue price history: 115 from
          Kidsland, a LEGO Certified Store in Hong Kong, and 115 from LCSTW, a
          LEGO Authorized Store in Taiwan. Each record is matched by exact LEGO
          set number and retains the displayed pay-today price, any displayed
          list price, the store&apos;s availability wording, and a direct
          product page link. These are store prices, not LEGO.com UK RRP or
          currency conversions.
        </p>

        <div
          style={{
            display: 'grid',
            gap: 12,
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            marginTop: 18,
          }}
        >
          <section
            style={{
              background: '#f6f8fb',
              border: '1px solid var(--line)',
              borderRadius: 10,
              padding: 16,
            }}
          >
            <h3
              style={{ color: 'var(--ink)', fontSize: 17, margin: '0 0 8px' }}
            >
              Hong Kong · 115 observations
            </h3>
            <p style={{ ...bodyStyle, margin: '0 0 10px' }}>
              Prices in HKD from LEGO Certified Store HK (Kidsland).
            </p>
            <a
              href="https://lego.kidslandgroup.com/categories/2026-new"
              rel="noopener noreferrer"
              style={sourceLinkStyle}
              target="_blank"
            >
              Kidsland 2026 new LEGO listings ↗
            </a>
          </section>
          <section
            style={{
              background: '#f6f8fb',
              border: '1px solid var(--line)',
              borderRadius: 10,
              padding: 16,
            }}
          >
            <h3
              style={{ color: 'var(--ink)', fontSize: 17, margin: '0 0 8px' }}
            >
              Taiwan · 115 observations
            </h3>
            <p style={{ ...bodyStyle, margin: '0 0 10px' }}>
              Prices in TWD from LEGO Authorized Store Taiwan (LCSTW).
            </p>
            <a
              href="https://www.lcstw.com.tw/categories/2026"
              rel="noopener noreferrer"
              style={sourceLinkStyle}
              target="_blank"
            >
              LCSTW 2026 LEGO listings ↗
            </a>
          </section>
        </div>
      </article>

      <article style={panelStyle}>
        <p
          style={{
            color: 'var(--blue)',
            fontSize: 13,
            fontWeight: 850,
            margin: '0 0 8px',
          }}
        >
          14 November 2026
        </p>
        <h2 style={{ color: 'var(--ink)', fontSize: 24, margin: '0 0 12px' }}>
          HobbyDigi Hong Kong LEGO prices
        </h2>
        <p style={bodyStyle}>
          Added seven dated HKD observations after checking each exact HobbyDigi
          product page. These are retailer prices, not LEGO RRP; availability is
          the wording shown on each page at the check date.
        </p>
        <ul style={{ ...bodyStyle, paddingLeft: 22 }}>
          <li>
            <a href="https://www.hobbydigi.com/zh_hant_hk/lego/legor-21375-ideas-godzilla">
              21375 Godzilla
            </a>{' '}
            — HK$2,949 (regular HK$3,299); available to order. LEGO announced
            release from 27 November 2026.
          </li>
          <li>
            <a href="https://www.hobbydigi.com/zh_hant_hk/lego/legor-30723-ninjagor-polybag-ninja-cole-s-car">
              30723 Ninja Cole&apos;s Car
            </a>{' '}
            — HK$49; in stock.
          </li>
          <li>
            <a href="https://www.hobbydigi.com/zh_hant_hk/lego/legor-30728-star-warstm-polybag-the-razor-cresttm-mini-build">
              30728 The Razor Crest Mini-Build
            </a>{' '}
            — HK$49; in stock.
          </li>
          <li>
            <a href="https://www.hobbydigi.com/zh_hant_hk/lego/legor-30732-minecraftr-polybag-alex-s-campfire-conflict">
              30732 Alex&apos;s Campfire Conflict
            </a>{' '}
            — HK$49; in stock.
          </li>
          <li>
            <a href="https://www.hobbydigi.com/zh_hant_hk/lego/legor-30736-technictm-polybag-white-seaplane">
              30736 White Seaplane
            </a>{' '}
            — HK$49; in stock.
          </li>
          <li>
            <a href="https://www.hobbydigi.com/zh_hant_hk/lego/legor-40898-icons-venetian-water-taxi">
              40898 Venetian Water Taxi
            </a>{' '}
            — HK$499; in stock.
          </li>
          <li>
            <a href="https://www.hobbydigi.com/zh_hant_hk/lego/legor-40900-exclusive-scary-haunted-tree">
              40900 Scary Haunted Tree
            </a>{' '}
            — HK$199; in stock.
          </li>
        </ul>
        <p style={bodyStyle}>
          The category pages were used only to discover products. Other listings
          remain unverified and were not imported; this update is not a complete
          refresh of all HobbyDigi LEGO prices.
        </p>
      </article>

      <article style={panelStyle}>
        <h2 style={{ color: 'var(--ink)', fontSize: 21, margin: '0 0 10px' }}>
          Matching and availability notes
        </h2>
        <ul style={{ ...bodyStyle, paddingLeft: 22 }}>
          <li>
            Only exact set-number matches were imported. Five Kidsland IDs
            (11388, 21375, 40872, 40873, 40883) and five LCSTW IDs (11388,
            21375, 40872, 40879, 76470) were left out because they did not match
            a catalogue product; this does not mean the stores do not list them.
          </li>
          <li>
            Set 21067 was listed at HK$2,184 (regular HK$2,299) by Kidsland and
            NT$7,999 (regular NT$10,999) by LCSTW. Both direct product pages
            indicated sold out when checked; neither price is presented as
            available stock.
          </li>
          <li>
            No earlier observation was overwritten. The new dated rows are
            appended, so the product detail price-history charts can show the
            November snapshot alongside other recorded observations.
          </li>
        </ul>
      </article>

      <p style={{ ...bodyStyle, fontSize: 13 }}>
        Browse a set to see its recorded offers and direct seller links. For
        implementation notes, see the project changelog in the repository.
      </p>
    </main>
  );
}
