export type ButtonVariant = 'primary' | 'outline' | 'on-dark' | 'facebook';

const BASE_CLASS =
  'inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-7 font-bold transition-[background-color,border-color,transform] duration-150 ease-out active:scale-[0.98] md:min-h-14';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-hover',
  outline: 'border-2 border-ink text-ink hover:bg-surface',
  'on-dark': 'bg-on-dark text-ink hover:bg-surface',
  facebook: 'bg-facebook text-white hover:bg-facebook-hover',
};

// DESIGN.md §4 "Button": links styled as buttons, WhatsApp and Facebook links share these classes
export function getButtonClassName(variant: ButtonVariant): string {
  return `${BASE_CLASS} ${VARIANT_CLASSES[variant]}`;
}
