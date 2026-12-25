import bricksetRetiringData from '../data/retiring-soon.json';
import { displayBuildDate } from './display-date';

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

// Brickset's lists are fixed on the day they were synced. A set moves to the retired
// list once its exit date has passed.
export function datedRetirementLists<T extends { exitDate: string }>(
  { retiringSoon, alreadyRetired }: { retiringSoon: readonly T[]; alreadyRetired: readonly T[] },
  asOf: string,
) {
  const passed = retiringSoon.filter(({ exitDate }) => exitDate < asOf);
  return {
    retiringSoon: retiringSoon.filter(({ exitDate }) => exitDate >= asOf),
    alreadyRetired: [...passed, ...alreadyRetired].sort((a, b) => b.exitDate.localeCompare(a.exitDate)),
  };
}

export const retirementLists = datedRetirementLists(bricksetRetiringData, displayBuildDate);
export const retirementStatus = createRetirementStatusLookup(retirementLists);
