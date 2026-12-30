/** Turns a list of symbol ids separated by spaces into a reel strip. */
export const strip = (ids: string): string[] => ids.trim().split(/\s+/);
