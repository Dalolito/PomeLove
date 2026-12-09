import { Puppy } from '@/domain/entities/Puppy';
import { Dictionary } from '@/shared/i18n/dictionary';
import { replaceText } from '@/shared/i18n/replace-text';
import {
  openWhatsAppChat,
  openWhatsAppMessage,
} from '@/shared/contact/whatsapp';

export function openWhatsAppContact(
  puppy: Puppy,
  dict: Dictionary,
  locale: string = 'es'
): void {
  try {
    const message = generateWhatsAppMessage(puppy, dict, locale);
    openWhatsAppMessage(message);
  } catch (error) {
    console.error('Error opening WhatsApp:', error);
    openWhatsAppChat();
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
