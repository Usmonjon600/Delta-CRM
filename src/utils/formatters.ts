/**
 * Valyutani o'zbek so'mi (UZS) formatida chiqaradi.
 * Masalan: 12 450 000 so'm
 */
export function formatCurrency(amount: number, options?: { compact?: boolean; signed?: boolean }): string {
  const { compact = false, signed = false } = options ?? {};
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : signed && amount > 0 ? '+' : '';

  if (compact) {
    if (abs >= 1_000_000_000) {
      return `${sign}${(abs / 1_000_000_000).toFixed(1).replace('.', ',')} mlrd`;
    }
    if (abs >= 1_000_000) {
      return `${sign}${(abs / 1_000_000).toFixed(1).replace('.', ',')} mln`;
    }
    if (abs >= 1_000) {
      return `${sign}${Math.round(abs / 1_000)} ming`;
    }
    return `${sign}${abs}`;
  }

  const formattedNumber = Math.round(abs)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  return `${sign}${formattedNumber} so'm`;
}

/**
 * Foiz o'zgarishini +12.4% yoki -5.2% ko'rinishida formatlaydi.
 */
export function formatPercent(value: number, options?: { signed?: boolean }): string {
  const { signed = true } = options ?? {};
  const fixed = Math.abs(value).toFixed(1);
  if (value < 0) return `-${fixed}%`;
  if (signed && value > 0) return `+${fixed}%`;
  return `${fixed}%`;
}
