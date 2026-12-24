// Rounded, so £79.99 off £159.99 and £27.49 off £54.99 both count as 50%.
export function discountPercent({ amount, fullPrice }: { amount: number; fullPrice: number }) {
  return Math.round((1 - amount / fullPrice) * 100);
}
