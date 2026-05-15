import { authAxios } from './authAxios';
import { authStore, type AuthUser } from './authStore';
import { getDeviceId } from './deviceId';
import { getDeviceName } from './parseUA';

const extractMsg = (error: unknown): string => {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const resp = (error as { response?: { data?: { msg?: string } } }).response;
    if (resp?.data?.msg) return resp.data.msg;
  }
  if (error instanceof Error) return error.message;
  return '未知錯誤';
};

type LoginResponseData = {
  accessToken: string;
  userId: string;
  account: string;
  email: string;
  name: string;
  role: string;
};

export const login = async (
  account: string,
  password: string,
): Promise<{ accessToken: string; user: AuthUser }> => {
  try {
    const res = await authAxios.post<{ data: LoginResponseData }>(
      '/api-backend/users/admin-login',
      {
        account,
        password,
        deviceId: getDeviceId(),
        deviceName: getDeviceName(),
      },
    );
    const d = res.data.data;
    return {
      accessToken: d.accessToken,
      user: {
        userId: d.userId,
        account: d.account,
        email: d.email,
        name: d.name,
        role: d.role,
      },
    };
  } catch (error) {
    throw new Error(extractMsg(error));
  }
};

export const refresh = async (): Promise<{ accessToken: string }> => {
  try {
    const res = await authAxios.post<{ data: { accessToken: string } }>(
      '/api/user/refresh',
    );
    return { accessToken: res.data.data.accessToken };
  } catch (error) {
    throw new Error(extractMsg(error));
  }
};

export const logout = async (): Promise<void> => {
  const token = authStore.getToken();
  if (!token) return;
  try {
    await authAxios.post(
      '/api/user/logout',
      {},
      { headers: { Authorization: `Bearer ${token}` } },
    );
  } catch {
    // logout best-effort：失敗也不擋前端清狀態
  }
};
