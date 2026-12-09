import { Puppy } from '@/domain/entities/Puppy';
import { Dictionary } from '@/shared/i18n/dictionary';
import { replaceText } from '@/shared/i18n/replace-text';
import { WHATSAPP_PHONE } from '@/shared/config/site';

const WHATSAPP_CHAT_URL = `https://wa.me/${WHATSAPP_PHONE}`;

export function openWhatsAppContact(
  puppy: Puppy,
  dict: Dictionary,
  locale: string = 'es'
): void {
  try {
    const message = generateWhatsAppMessage(puppy, dict, locale);
    openInNewTab(buildWhatsAppUrl(message));
  } catch (error) {
    console.error('Error opening WhatsApp:', error);
    openInNewTab(WHATSAPP_CHAT_URL);
  }
}

function generateWhatsAppMessage(
  puppy: Puppy,
  dict: Dictionary,
  locale: string
): string {
  const messageTemplate = puppy.available
    ? dict.whatsapp?.messageTemplate ||
      dict.whatsapp?.basicMessage ||
      dict.utils.errors.unexpected
    : dict.whatsapp?.messageTemplateUnavailable ||
      dict.whatsapp?.messageTemplate ||
      dict.whatsapp?.basicMessage ||
      dict.utils.errors.unexpected;

  const genderText = dict.admin.forms.gender[puppy.gender] || puppy.gender;

  return replaceText(messageTemplate, {
    puppyName: puppy.name,
    category: puppy.category.name,
    gender: genderText,
  });
}

function buildWhatsAppUrl(message: string): string {
  return `${WHATSAPP_CHAT_URL}?text=${encodeURIComponent(message)}`;
}

export function openBasicWhatsAppContact(dict: Dictionary): void {
  const basicMessage =
    dict.whatsapp?.basicMessage || dict.utils.errors.unexpected;
  openInNewTab(buildWhatsAppUrl(basicMessage));
}

export function openWhatsAppChat(): void {
  openInNewTab(WHATSAPP_CHAT_URL);
}

function openInNewTab(url: string): void {
  window.open(url, '_blank', 'noopener,noreferrer');
}
