import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { middleware } from '@/middleware';
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
} from '@/shared/auth/sessionToken';

const BASE_URL = 'http://localhost:3000';
const ACTION_ID = '60abc';

function buildRequest(
  path: string,
  init: { method?: string; actionId?: string; cookie?: string } = {}
): NextRequest {
  const headers = new Headers();
  if (init.actionId) headers.set('Next-Action', init.actionId);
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
