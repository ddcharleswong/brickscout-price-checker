'use client';

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { assetVersion } from '@/app/catalogue-config';
import type { CatalogueBootstrap } from '@/app/catalogue-bootstrap';
import { shopBestBuysHash } from '@/lib/shop-best-buys';

const lastShopKey = 'zoebrick.lastShop';

// Each shop's own logo, unchanged. LEGO UK gets plain bricks, because LEGO does not allow its logo on unofficial sites.
const shopPictures: Record<string, string> = {
  'Smyths Toys': 'smyths-toys',
  'LEGO UK': 'lego-uk',
  'John Lewis': 'john-lewis',
  Argos: 'argos',
  'Costco UK': 'costco-uk',
  'The Entertainer': 'the-entertainer',
  Hamleys: 'hamleys',
};

// Lists the UK shops a visitor could be standing in. The shop chosen last time comes first.
export function ShopPicker({ shops, onChoose, onClose }: {
  shops: CatalogueBootstrap['bestBuyShops'];
  onChoose: (id: string) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [lastShop] = useState(() => {
    try { return localStorage.getItem(lastShopKey); }
    catch { return null; }
  });
  useEffect(() => { dialogRef.current?.showModal(); }, []);
  const ordered = [...shops].sort((a, b) => Number(b.id === lastShop) - Number(a.id === lastShop));
  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- Escape and the close button do the same as a click outside.
    <dialog ref={dialogRef} className="shop-picker" aria-labelledby="shop-picker-heading" onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="shop-picker-panel">
        <h2 id="shop-picker-heading">Which shop are you in?</h2>
        <button type="button" className="shop-picker-close" aria-label="Close" onClick={() => dialogRef.current?.close()}>
          <X size={20} />
        </button>
        <p>See the sets no other UK shop we track sells for less.</p>
        <ul>
          {ordered.map(({ id, name, count, discount }) => (
            <li key={id}>
              <a href={shopBestBuysHash(name)} onClick={(event) => {
                // The address keeps the shop, so the page can be bookmarked or added to a home screen.
                event.preventDefault();
                window.history.replaceState(window.history.state, '', shopBestBuysHash(name));
                try { localStorage.setItem(lastShopKey, id); } catch { /* Storage may be unavailable. */ }
                dialogRef.current?.close();
                onChoose(id);
              }}>
                <span className="shop-picker-logo">
                  {Object.hasOwn(shopPictures, name) && (
                    // oxlint-disable-next-line next/no-img-element -- Static WebP logo.
                    <img src={`/category-images/shop-${shopPictures[name]}.webp${assetVersion}`} alt="" width={320} height={176} decoding="async" />
                  )}
                </span>
                <strong>{name}</strong>
                <span>{count} best {count === 1 ? 'buy' : 'buys'}</span>
                <em>Up to {discount}% off</em>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
