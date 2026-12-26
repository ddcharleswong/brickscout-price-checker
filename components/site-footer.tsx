export function SiteFooter({ version, staticPage = false }: { version: string; staticPage?: boolean }) {
  return (
    <footer className={staticPage ? 'static-footer' : undefined} data-site-version={version}>
      <div className="shell footer-layout">
        <b className="footer-brand">ZoeBrick</b>
        <div className="footer-links">
          {/* oxlint-disable next/no-html-link-for-pages -- These routes are generated as standalone HTML. */}
          <a className="cookie-footer-link" href="/deals/">UK deals</a>
          <a className="cookie-footer-link" href="/new-releases/">New releases</a>
          <a className="cookie-footer-link" href="/retiring-soon/">Retiring soon</a>
          <a className="cookie-footer-link" href="/compare-prices/">UK, HK and Taiwan prices</a>
          <a className="cookie-footer-link" href="/about/">About us</a>
          <a className="cookie-footer-link" href="/privacy/">Privacy</a>
          <a className="cookie-footer-link" href="/contact/">Contact</a>
          <a className="cookie-footer-link" href="/affiliate-disclosure/">Affiliate disclosure</a>
          {/* oxlint-enable next/no-html-link-for-pages */}
          <button className="cookie-footer-link" type="button" data-cookie-settings="" aria-controls="cookie-banner">
            Cookie settings
          </button>
        </div>
        <p className="footer-copy">Prices on ZoeBrick are a guide and can change at any time. The price the shop charges when you buy is the final price. Not affiliated with the LEGO Group. As an Amazon Associate I earn from qualifying purchases. ZoeBrick may also earn a commission from qualifying purchases through The Entertainer’s Awin links at the same price.</p>
      </div>
    </footer>
  );
}
