/** Drapeau emoji ISO 3166-1 alpha-2 — jamais les lettres « FR » à l’écran. */
export function countryFlagEmoji(countryCode: string | null | undefined): string | null {
  const cc = (countryCode || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) return null;
  const chars = Array.from(cc).map((c) => 0x1f1e6 - 65 + c.charCodeAt(0));
  return String.fromCodePoint(...chars);
}
