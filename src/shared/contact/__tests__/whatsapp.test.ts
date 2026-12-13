import { describe, expect, it } from 'vitest';

import {
  WHATSAPP_CHAT_URL,
  buildBasicWhatsAppUrl,
  buildWhatsAppUrl,
} from '@/shared/contact/whatsapp';
import type { Dictionary } from '@/shared/i18n/dictionary';
import es from '@/shared/i18n/messages/es.json';

describe('buildWhatsAppUrl', () => {
  it('opens the business chat with the message encoded', () => {
    expect(buildWhatsAppUrl('¡Hola! ¿Precio & edad?')).toBe(
      `${WHATSAPP_CHAT_URL}?text=%C2%A1Hola!%20%C2%BFPrecio%20%26%20edad%3F`
    );
  });
});

describe('buildBasicWhatsAppUrl', () => {
  it('uses the basic message of the dictionary', () => {
    const dict: Dictionary = es;

    expect(buildBasicWhatsAppUrl(dict)).toBe(
      buildWhatsAppUrl(es.whatsapp.basicMessage)
    );
  });
});
