export type Currency = 'COP' | 'USD';

const INTL_LOCALES: Record<string, string> = {
  es: 'es-CO',
  en: 'en-US',
};
const DEFAULT_INTL_LOCALE = 'es-CO';

// the code after the amount tells COP from USD, since both use "$"
export function formatPrice(
  amount: number,
  currency: Currency,
  locale: string
): string {
  const formattedAmount = new Intl.NumberFormat(
    INTL_LOCALES[locale] ?? DEFAULT_INTL_LOCALE,
    {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
      maximumFractionDigits: 0,
    }
  ).format(amount);

  return `${formattedAmount}\u00a0${currency}`;
}
