import { msal } from '../auth/AuthContext';

const base = import.meta.env.VITE_API_BASE_URL || '/api/v1';

async function authHeaders() {
  const account =
    msal?.getActiveAccount?.() || msal?.getAllAccounts?.()[0];

  let token = null;

  if (account && msal) {
    try {
      const scope = import.meta.env.VITE_MICROSOFT_API_SCOPE?.trim();
      token = (
        await msal.acquireTokenSilent({
          scopes: scope ? [scope] : ['User.Read'],
          account,
        })
      ).accessToken;
    } catch {
      /* route guard owns interactive login */
    }
  }

  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(account?.homeAccountId
      ? { 'X-Demo-User': account.homeAccountId }
      : {}),
  };
}

export async function api(path, options = {}) {
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(await authHeaders()),
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    throw new Error(
      (await response.json().catch(() => ({}))).error || 'Request failed'
    );
  }

  return response.status === 204 ? null : response.json();
}

export const get = (path) => api(path);
export const create = (path, body) =>
  api(path, { method: 'POST', body: JSON.stringify(body) });
export const update = (path, body) =>
  api(path, { method: 'PATCH', body: JSON.stringify(body) });
