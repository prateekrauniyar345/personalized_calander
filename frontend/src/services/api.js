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

  const externalId =
    account?.homeAccountId || account?.localAccountId || '';
  const email =
    account?.username ||
    account?.idTokenClaims?.email ||
    account?.idTokenClaims?.preferred_username ||
    '';
  const displayName =
    account?.name || account?.idTokenClaims?.name || '';

  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(externalId ? { 'X-Demo-User': externalId } : {}),
    ...(email ? { 'X-User-Email': email } : {}),
    ...(displayName ? { 'X-User-Name': displayName } : {}),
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
    const errBody = await response.json().catch(() => ({}));
    throw new Error(
      errBody.error || errBody.message || errBody.status || 'Request failed'
    );
  }

  return response.status === 204 ? null : response.json();
}

export const get = (path) => api(path);
export const create = (path, body) =>
  api(path, { method: 'POST', body: JSON.stringify(body) });
export const update = (path, body) =>
  api(path, { method: 'PATCH', body: JSON.stringify(body) });
export const remove = (path) => api(path, { method: 'DELETE' });
