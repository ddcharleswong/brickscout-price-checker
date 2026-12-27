import type { PriceRecord } from '@/lib/price-types';

export type PriceOffer = {
  retailer: string;
  country: 'UK' | 'HK' | 'TW';
  currency: 'GBP' | 'HKD' | 'TWD';
  price: number;
  url?: string;
  checked?: string;
  availability?: string;
  condition?: string;
  sourceType?: string;
  announcedLaunch?: string;
};
export type ProductVideo = {
  kind: 'official-product' | 'designer-interview';
  title: string;
  sourceName: string;
  sourcePageUrl: string;
} & (
  | { mediaType: 'mp4'; mediaUrl: string }
  | { mediaType: 'youtube'; youtubeId: string }
);
export type Product = {
  set: string;
  name: string;
  theme: string;
  pieces: number | null;
  age: string;
  rrp: number | null;
  price: number | null;
  retailer: string;
  release: string;
  month: string;
  status: string;
  quality: string;
  source: string;
  offers?: PriceOffer[];
  official?: boolean;
  sold?: boolean;
  discount?: number;
  exclusive?: boolean;
  minifigs?: number | null;
  notes?: string;
  officialRrpSource?: string;
  priceChecked?: string;
  officialRrpChecked?: string;
  officialAvailability?: string;
  hkPrice?: number;
  hkListPrice?: number | null;
  hkSource?: string;
  hkAvailability?: string;
  twPrice?: number | null;
  twListPrice?: number | null;
  twSource?: string;
  twAvailability?: string;
  observations?: PriceRecord[];
  officialHistory?: PriceRecord[];
  // Listing-only data derived at build time. Full observations stay on set pages.
  priceSnapshot?: {
    asOf: string;
    prices: PriceRecord[];
    fullPrices: Partial<Record<'UK' | 'HK' | 'TW', number>>;
  };
  image?: string | null;
  announcementSource?: string;
  priorReportSource?: string;
  promotionUpdateSource?: string;
  videos?: ProductVideo[];
  checked?: string;
  color: string;
};
