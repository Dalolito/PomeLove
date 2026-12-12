import { Dictionary } from '@/shared/i18n/dictionary';
import { WHATSAPP_PHONE } from '@/shared/config/site';

export const WHATSAPP_CHAT_URL = `https://wa.me/${WHATSAPP_PHONE}`;

export function openWhatsAppMessage(message: string): void {
  openInNewTab(buildWhatsAppUrl(message));
}

function buildWhatsAppUrl(message: string): string {
  return `${WHATSAPP_CHAT_URL}?text=${encodeURIComponent(message)}`;
}

export function openBasicWhatsAppContact(dict: Dictionary): void {
  const basicMessage =
    dict.whatsapp?.basicMessage || dict.utils.errors.unexpected;
  openWhatsAppMessage(basicMessage);
}

export function openWhatsAppChat(): void {
  openInNewTab(WHATSAPP_CHAT_URL);
}

function openInNewTab(url: string): void {
  window.open(url, '_blank', 'noopener,noreferrer');
}
