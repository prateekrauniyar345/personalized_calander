import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { PublicClientApplication } from '@azure/msal-browser';

const clientId = import.meta.env.VITE_MICROSOFT_CLIENT_ID?.trim();
const tenantId = import.meta.env.VITE_MICROSOFT_TENANT_ID || 'common';
const apiScope = import.meta.env.VITE_MICROSOFT_API_SCOPE?.trim();
const redirectUri =
  import.meta.env.VITE_MICROSOFT_REDIRECT_URI?.trim() || window.location.origin;

export const msal = clientId
  ? new PublicClientApplication({
      auth: {
        clientId,
        authority: `https://login.microsoftonline.com/${tenantId}`,
        redirectUri,
        postLogoutRedirectUri: window.location.origin,
      },
      cache: {
        cacheLocation: 'localStorage',
        storeAuthStateInCookie: false,
      },
    })
  : null;

const loginRequest = {
  scopes: apiScope ? [apiScope] : ['User.Read'],
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [ready, setReady] = useState(!msal);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!msal) return undefined;

    let mounted = true;

    msal
      .initialize()
      .then(() => msal.handleRedirectPromise())
      .then((result) => {
        if (!mounted) return;

        const next =
          result?.account ||
          msal.getActiveAccount() ||
          msal.getAllAccounts()[0] ||
          null;

        if (next) {
          msal.setActiveAccount(next);
          setAccount(next);
        }

        setReady(true);
      })
      .catch((error) => {
        if (mounted) {
          setAuthError(
            error?.message || 'Microsoft sign-in could not be initialized.'
          );
          setReady(true);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const login = async () => {
    if (!msal) {
      setAuthError(
        'Microsoft sign-in is not configured yet. Add VITE_MICROSOFT_CLIENT_ID to frontend/.env and restart the frontend.'
      );
      return null;
    }

    try {
      setAuthError('');
      await msal.loginRedirect({
        ...loginRequest,
        prompt: 'select_account',
      });
      return null;
    } catch (error) {
      setAuthError(error?.message || 'Microsoft sign-in failed.');
      return null;
    }
  };

  const value = useMemo(
    () => ({
      account,
      ready,
      configured: Boolean(msal),
      authError,
      login,
      logout: () =>
        msal?.logoutRedirect({
          postLogoutRedirectUri: window.location.origin,
        }),
      acquireToken: async () => {
        if (!msal || !account) return null;

        try {
          return (
            await msal.acquireTokenSilent({
              ...loginRequest,
              account,
            })
          ).accessToken;
        } catch (error) {
          if (error?.name === 'InteractionRequiredAuthError') {
            await msal.acquireTokenRedirect(loginRequest);
          }
          return null;
        }
      },
    }),
    [account, ready, authError]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
