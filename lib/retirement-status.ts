import bricksetRetiringData from '../data/retiring-soon.json';

type RetirementLists = {
  retiringSoon: readonly { set: string }[];
  alreadyRetired: readonly { set: string }[];
};

export function createRetirementStatusLookup({ retiringSoon, alreadyRetired }: RetirementLists) {
  const upcoming = new Set(retiringSoon.map(({ set }) => set));
  const retired = new Set(alreadyRetired.map(({ set }) => set));

  return (set: string) => {
    if (upcoming.has(set)) return 'Retiring soon';
    if (retired.has(set)) return 'Retired';
  };
}

export const retirementStatus = createRetirementStatusLookup(bricksetRetiringData);
