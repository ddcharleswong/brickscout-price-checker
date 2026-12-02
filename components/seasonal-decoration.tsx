import type { CSSProperties } from 'react';
import { seasonalAccentStyle } from '@/lib/seasonal.mjs';

const lights = Array.from({ length: 24 }, (_, index) => index);
const flakes = [
  [4, 23, 4], [10, 65, 6], [18, 39, 5], [23, 81, 4],
  [29, 21, 6], [35, 57, 4], [40, 73, 6], [46, 33, 4],
  [53, 54, 5], [59, 19, 4], [64, 77, 6], [71, 44, 4],
  [77, 30, 5], [84, 63, 4], [91, 22, 6], [96, 78, 5],
];

type DecorationProps = {
  id: string;
  active: boolean;
  accents: { green: string; red: string; gold: string };
};

export function SeasonalDecoration({ id, active, accents }: DecorationProps) {
  return (
    <div className="seasonal-decoration" aria-hidden="true" data-seasonal-surface={id}
      data-seasonal-default={active ? 'on' : 'off'} style={seasonalAccentStyle(accents) as CSSProperties}>
      <div className="seasonal-garland">
        {lights.map((index) => <span key={index} className="seasonal-bulb" />)}
      </div>
      <div className="seasonal-snow">
        {flakes.map(([x, y, size], index) => (
          <span key={x} className="seasonal-flake" style={{
            left: x + '%',
            top: y + '%',
            width: size,
            animationDelay: -(index % 7) + 's',
          }} />
        ))}
      </div>
    </div>
  );
}

const pageFlakes = Array.from({ length: 24 }, (_, index) => index);

export function ChristmasPageSnow({ active }: { active: boolean }) {
  return (
    <div className="christmas-page-snow" aria-hidden="true" data-seasonal-surface="christmas"
      data-seasonal-default={active ? 'on' : 'off'}>
      {pageFlakes.map((index) => (
        <span key={index} style={{
          left: (index * 37 % 97 + 1) + '%',
          width: 4 + index * 7 % 5,
          animationDuration: (14 + index * 3 % 11) + 's',
          animationDelay: -(index * 11 % 25) + 's',
        }} />
      ))}
    </div>
  );
}
