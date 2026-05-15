import type { DataProvider } from "react-admin";
import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { authStore } from "./auth/authStore";
import * as authApi from "./auth/authApi";

const apiUrl = "http://localhost:3000/api-backend"; // 你的後端 API

const extractApiMsg = (error: unknown): string => {
  if (typeof error === "object" && error !== null && "response" in error) {
    const resp = (error as { response?: { data?: { msg?: string } } }).response;
    if (resp?.data?.msg) return resp.data.msg;
  }
  if (error instanceof Error) return error.message;
  return "未知錯誤";
};

const axiosInstance = axios.create({
  baseURL: apiUrl,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

// Request: 若 store 有 token，自動掛 Authorization header
axiosInstance.interceptors.request.use((config) => {
  const token = authStore.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response: 401 → 單一 in-flight refresh Promise → retry
type RetryConfig = InternalAxiosRequestConfig & { _retried?: boolean };
let refreshing: Promise<string> | null = null;

const getRefreshedToken = (): Promise<string> => {
  if (!refreshing) {
    refreshing = authApi
      .refresh()
      .then(({ accessToken }) => {
        authStore.setToken(accessToken);
        return accessToken;
      })
      .catch((err) => {
        authStore.clear();
        throw err;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
};

axiosInstance.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const config = error.config as RetryConfig | undefined;
    if (error.response?.status !== 401 || !config || config._retried) {
      return Promise.reject(error);
    }
    config._retried = true;
    try {
      const newToken = await getRefreshedToken();
      config.headers = config.headers ?? {};
      (config.headers as Record<string, string>).Authorization = `Bearer ${newToken}`;
      return axiosInstance.request(config);
    } catch {
      // refresh 失敗仍以原 401 error 上拋，react-admin 的 checkError 才會偵測到 401 並跳登入
      return Promise.reject(error);
    }
  },
);

export const postOnlyDataProvider: DataProvider = {
  getList: async (resource, params) => {
    const body = {
      pagination: params.pagination,
      sort: params.sort,
      filter: params.filter,
    };
    const res = await axiosInstance.post(`/${resource}`, body);
    return {
      data: res.data.data,
      total: res.data.total,
    };
  },

  getOne: async (resource, { id }) => {
    const res = await axiosInstance.post(`/${resource}/getOne`, { id });
    return { data: res.data.data };
  },

  create: async (resource, { data }) => {
    try {
      const res = await axiosInstance.post(`/${resource}/create`, data);
      return { data: res.data.data };
    } catch (error) {
      throw new Error(extractApiMsg(error));
    }
  },

  update: async (resource, { id, data }) => {
    try {
      const res = await axiosInstance.post(`/${resource}/update`, {
        id,
        ...data,
      });
      return { data: res.data.data };
    } catch (error) {
      throw new Error(extractApiMsg(error));
    }
  },

  delete: async (resource, params) => {
    const user_id = params.previousData?.user_id;
    if (!user_id) throw new Error("缺少使用者id");
    const res = await axiosInstance.post(`/${resource}/delete`, { user_id });
    return { data: res.data.data };
  },

  getMany: async (resource, { ids }) => {
    const res = await axiosInstance.post(`/${resource}/getMany`, { ids });
    return { data: res.data.data };
  },

  getManyReference: async (resource, params) => {
    const body = {
      action: "getManyReference",
      target: params.target,
      id: params.id,
      pagination: params.pagination,
      sort: params.sort,
      filter: params.filter,
    };
    const res = await axiosInstance.post(`/${resource}/getManyReference`, body);
    return { data: res.data.data, total: res.data.total };
  },

  updateMany: async (resource, { ids, data }) => {
    const res = await axiosInstance.post(`/${resource}/updateMany`, {
      ids,
      data,
    });
    return { data: res.data.data };
  },

  deleteMany: async (resource, { ids }) => {
    const res = await axiosInstance.post(`/${resource}/deleteMany`, { ids });
    return { data: res.data.data };
  },

  getAvailableTime: async (resource: string, param: { date: string }) => {
    const res = await axiosInstance.post(`/${resource}/availableTime`, param);
    return { data: res.data.data };
  },
};
