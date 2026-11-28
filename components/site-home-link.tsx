import type { MouseEventHandler } from 'react';
import { assetVersion } from '@/app/catalogue-config';

export function SiteHomeLink({ onClick }: { onClick?: MouseEventHandler<HTMLAnchorElement> }) {
  return (
    // oxlint-disable-next-line next/no-html-link-for-pages -- Keep native navigation on modified clicks and static pages.
    <a className="cat-brand" href="/" aria-label="ZoeBrick home" onClick={onClick}>
      <img src={'/zoebrick-logo.png' + assetVersion} alt="ZoeBrick" width={144} height={43} />
    </a>
  );
}
