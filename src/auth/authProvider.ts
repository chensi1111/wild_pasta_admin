import type { AuthProvider } from 'react-admin';
import * as authApi from './authApi';
import { authStore } from './authStore';

type LoginParams = { account: string; password: string };

const getErrorStatus = (error: unknown): number | undefined => {
  if (typeof error !== 'object' || error === null) return undefined;
  const direct = (error as { status?: unknown }).status;
  if (typeof direct === 'number') return direct;
  const nested = (error as { response?: { status?: unknown } }).response?.status;
  if (typeof nested === 'number') return nested;
  return undefined;
};

export const authProvider: AuthProvider = {
  login: async (params) => {
    const { account, password } = params as LoginParams;
    const { accessToken, user } = await authApi.login(account, password);
    authStore.setLogin(accessToken, user);
  },

  logout: async () => {
    await authApi.logout();
    authStore.clear();
  },

  checkAuth: async () => {
    if (authStore.getToken()) return;
    const { accessToken } = await authApi.refresh();
    authStore.setToken(accessToken);
  },

  checkError: async (error) => {
    const status = getErrorStatus(error);
    if (status === 401 || status === 403) {
      authStore.clear();
      throw new Error();
    }
  },

  getIdentity: async () => {
    const user = authStore.getUser();
    if (!user) throw new Error('not logged in');
    return { id: user.userId, fullName: user.name };
  },

  getPermissions: async () => '',
};
