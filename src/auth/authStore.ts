export type AuthUser = {
  userId: string;
  account: string;
  email: string;
  name: string;
  role: string;
};

let accessToken: string | null = null;
let user: AuthUser | null = null;

export const authStore = {
  getToken: () => accessToken,
  getUser: () => user,
  setLogin: (token: string, u: AuthUser) => {
    accessToken = token;
    user = u;
  },
  setToken: (token: string) => {
    accessToken = token;
  },
  clear: () => {
    accessToken = null;
    user = null;
  },
};
