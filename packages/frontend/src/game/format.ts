/** Cents to dollars, leaving out the cents when there are none: 1250 -> $12.50, 1000 -> $10. */
export const money = (cents: number): string => {
  const digits = cents % 100 === 0 ? 0 : 2;
  return `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
};
