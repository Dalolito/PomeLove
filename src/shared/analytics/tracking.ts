import {
  GOOGLE_ADS_ID,
  GOOGLE_ADS_LEAD_CURRENCY,
  GOOGLE_ADS_LEAD_SEND_TO,
  GOOGLE_ADS_LEAD_VALUE,
} from '@/shared/config/site';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

function callGtag(...args: unknown[]): void {
  if (typeof window === 'undefined') return;

  // queue early calls the way the official snippet does; gtag.js only reads `arguments` objects
  if (!window.gtag) {
    const dataLayer = (window.dataLayer = window.dataLayer || []);
    window.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      dataLayer.push(arguments);
    };
  }

  window.gtag(...args);
}

// no stub here: the official pixel snippet skips loading when window.fbq already exists
function callFbq(...args: unknown[]): void {
  if (typeof window === 'undefined' || !window.fbq) return;
  window.fbq(...args);
}

function trackEvent(action: string, category: string, label?: string): void {
  callGtag('event', action, {
    event_category: category,
    event_label: label,
    value: undefined,
  });
}

export function trackLead(contactLabel?: string): void {
  callGtag('event', 'conversion', {
    send_to: GOOGLE_ADS_LEAD_SEND_TO,
    value: GOOGLE_ADS_LEAD_VALUE,
    currency: GOOGLE_ADS_LEAD_CURRENCY,
  });
  callFbq('track', 'Contact');

  if (contactLabel) {
    trackEvent('contact', 'whatsapp', contactLabel);
  }
}

export function trackPageView(path: string): void {
  callGtag('config', GOOGLE_ADS_ID, { page_path: path });
}

export function trackCatalogView(): void {
  trackEvent('view_item_list', 'catalog');
}

export function trackViewItem(
  puppyName: string,
  puppyId: string,
  category: string
): void {
  callGtag('event', 'view_item', {
    items: [
      { item_id: puppyId, item_name: puppyName, item_category: category },
    ],
  });
}
