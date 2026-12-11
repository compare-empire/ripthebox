export const usd = (cents: number, digits = 2) =>
  "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const usd0 = (cents: number) => usd(cents, cents >= 10000 ? 0 : 2);
export const odds = (w: number) => (w >= 0.5 ? `${Math.round(w * 100)}%` : `1 in ${Math.round(1 / w).toLocaleString("en-US")}`);
export function longDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
export const cardImage = (id: number) => `https://tcgplayer-cdn.tcgplayer.com/product/${id}_200w.jpg`;
/** A sharper card image for the big card in the hand. */
export const cardImageLg = (id: number) => `https://tcgplayer-cdn.tcgplayer.com/product/${id}_400w.jpg`;
