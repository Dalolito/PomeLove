import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { middleware } from '@/middleware';
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
} from '@/shared/auth/session-token';

const BASE_URL = 'http://localhost:3000';
const ACTION_ID = '60abc';

function buildRequest(
  path: string,
  init: {
    method?: string;
    actionId?: string;
    cookie?: string;
    host?: string;
    forwardedHost?: string;
  } = {}
): NextRequest {
  const headers = new Headers();
  if (init.actionId) headers.set('Next-Action', init.actionId);
  if (init.host) headers.set('Host', init.host);
  if (init.forwardedHost) headers.set('X-Forwarded-Host', init.forwardedHost);
  if (init.cookie)
    headers.set('Cookie', `${SESSION_COOKIE_NAME}=${init.cookie}`);
  return new NextRequest(new URL(path, BASE_URL), {
    method: init.method ?? 'GET',
    headers,
  });
}

function redirectLocation(response: Response): string | null {
  return response.headers.get('location');
}

describe('middleware', () => {
  beforeEach(() => {
    vi.stubEnv('SESSION_SECRET', 'test-secret-with-at-least-32-characters!');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('redirects an admin page visit without a session to the login', async () => {
    const response = await middleware(buildRequest('/en/admin/puppys'));

    expect(redirectLocation(response)).toBe(`${BASE_URL}/en/admin-login`);
  });

  it('lets a server action without a session reach requireAdmin', async () => {
    const response = await middleware(
      buildRequest('/es/admin/puppys/1/edit', {
        method: 'POST',
        actionId: ACTION_ID,
      })
    );

    expect(redirectLocation(response)).toBeNull();
  });

  it('redirects a plain POST without a session', async () => {
    const response = await middleware(
      buildRequest('/es/admin/puppys', { method: 'POST' })
    );

    expect(redirectLocation(response)).toBe(`${BASE_URL}/es/admin-login`);
  });

  it('redirects a GET with an action header without a session', async () => {
    const response = await middleware(
      buildRequest('/es/admin/puppys', { actionId: ACTION_ID })
    );

    expect(redirectLocation(response)).toBe(`${BASE_URL}/es/admin-login`);
  });

  it('lets an admin page visit with a session through', async () => {
    const cookie = await signSessionToken();

    const response = await middleware(
      buildRequest('/es/admin/puppys', { cookie })
    );

    expect(redirectLocation(response)).toBeNull();
  });
});

describe('middleware canonical domain', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('sends another host to the canonical domain in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');

    const response = await middleware(
      buildRequest('/es/catalog?category=2', { host: 'www.pomeloves.com' })
    );

    expect(response.status).toBe(301);
    expect(redirectLocation(response)).toBe(
      'https://pomeloves.com/es/catalog?category=2'
    );
  });

  it.each(['pomeloves.com', 'localhost:3000', 'healthcheck.railway.app'])(
    'serves %s without redirecting in production',
    async host => {
      vi.stubEnv('NODE_ENV', 'production');

      const response = await middleware(buildRequest('/es/catalog', { host }));

      expect(redirectLocation(response)).toBeNull();
    }
  );

  it('trusts x-forwarded-host over an internal host header', async () => {
    vi.stubEnv('NODE_ENV', 'production');

    const response = await middleware(
      buildRequest('/es/catalog', {
        host: 'pomelove.railway.internal:8080',
        forwardedHost: 'pomeloves.com',
      })
    );

    expect(redirectLocation(response)).toBeNull();
  });

  it('redirects when x-forwarded-host is another domain', async () => {
    vi.stubEnv('NODE_ENV', 'production');

    const response = await middleware(
      buildRequest('/es/catalog', {
        host: 'pomeloves.com',
        forwardedHost: 'www.pomeloves.com, proxy.internal',
      })
    );

    expect(response.status).toBe(301);
    expect(redirectLocation(response)).toBe('https://pomeloves.com/es/catalog');
  });

  it('does not redirect when the kill switch is on', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('DISABLE_CANONICAL_REDIRECT', 'true');

    const response = await middleware(
      buildRequest('/es/catalog', { host: 'www.pomeloves.com' })
    );

    expect(redirectLocation(response)).toBeNull();
  });

  it('does not redirect another host outside production', async () => {
    vi.stubEnv('NODE_ENV', 'development');

    const response = await middleware(
      buildRequest('/es/catalog', { host: 'www.pomeloves.com' })
    );

    expect(redirectLocation(response)).toBeNull();
  });

  it('redirects the root to the default locale permanently', async () => {
    const response = await middleware(buildRequest('/'));

    expect(response.status).toBe(308);
    expect(redirectLocation(response)).toBe(`${BASE_URL}/es`);
  });
});
