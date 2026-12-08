export function SiteFooter({ version, staticPage = false }: { version: string; staticPage?: boolean }) {
  return (
    <footer className={staticPage ? 'static-footer' : undefined} data-site-version={version}>
      <div className="shell footer-layout">
        <b className="footer-brand">ZoeBrick</b>
        <div className="footer-links">
          <a className="cookie-footer-link" href="/privacy/">Privacy</a>
          <a className="cookie-footer-link" href="/contact/">Contact</a>
          <a className="cookie-footer-link" href="/affiliate-disclosure/">Affiliate disclosure</a>
          <button className="cookie-footer-link" type="button" data-cookie-settings="" aria-controls="cookie-banner">
            Cookie settings
          </button>
        </div>
        <p className="footer-copy">Not affiliated with the LEGO Group. As an Amazon Associate I earn from qualifying purchases. ZoeBrick may also earn a commission from qualifying purchases through The Entertainer’s Awin links at the same price.</p>
      </div>
    </footer>
  );
}
