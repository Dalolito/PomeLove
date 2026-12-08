import { afterEach, describe, expect, it, vi } from 'vitest';

import { trackLead } from '@/features/analytics/tracking';

const LEAD_CONVERSION = {
  send_to: 'AW-17521038351/z_RSCNGhjZobEI-o16JB',
  value: 3000,
  currency: 'COP',
};

function stubWindow(tags: Partial<Window>): Partial<Window> {
  const fakeWindow = { ...tags };
  vi.stubGlobal('window', fakeWindow);
  return fakeWindow;
}

function callsTo(mock: ReturnType<typeof vi.fn>, ...head: unknown[]) {
  return mock.mock.calls.filter(call =>
    head.every((value, index) => call[index] === value)
  );
}

describe('trackLead', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fires one Google Ads conversion and one Meta Contact', () => {
    const gtag = vi.fn();
    const fbq = vi.fn();
    stubWindow({ gtag, fbq });

    trackLead();

    expect(callsTo(gtag, 'event', 'conversion')).toEqual([
      ['event', 'conversion', LEAD_CONVERSION],
    ]);
    expect(fbq.mock.calls).toEqual([['track', 'Contact']]);
    expect(gtag).toHaveBeenCalledTimes(1);
  });

  it('also sends the contact event when it gets a label', () => {
    const gtag = vi.fn();
    const fbq = vi.fn();
    stubWindow({ gtag, fbq });

    trackLead('Luna');

    expect(callsTo(gtag, 'event', 'conversion')).toHaveLength(1);
    expect(callsTo(gtag, 'event', 'contact')).toEqual([
      [
        'event',
        'contact',
        { event_category: 'whatsapp', event_label: 'Luna', value: undefined },
      ],
    ]);
    expect(fbq).toHaveBeenCalledTimes(1);
  });

  it('queues the conversion in dataLayer before gtag.js exists', () => {
    const fakeWindow = stubWindow({});

    trackLead();

    expect(fakeWindow.dataLayer).toHaveLength(1);
    const [queued] = fakeWindow.dataLayer!;
    expect(Object.prototype.toString.call(queued)).toBe('[object Arguments]');
    expect(Array.from(queued as IArguments)).toEqual([
      'event',
      'conversion',
      LEAD_CONVERSION,
    ]);
  });

  it('does not throw without the Meta pixel', () => {
    stubWindow({});

    expect(() => trackLead('Luna')).not.toThrow();
  });

  it('does not throw on the server', () => {
    expect(typeof window).toBe('undefined');
    expect(() => trackLead()).not.toThrow();
  });
});
