const TOKEN_KEY = 'huu_wms_access_token';
const ROLE_KEY = 'huu_wms_role';

export const storage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clearToken: () => localStorage.removeItem(TOKEN_KEY),
  getRole: () => localStorage.getItem(ROLE_KEY),
  setRole: (role: string) => localStorage.setItem(ROLE_KEY, role),
  clearRole: () => localStorage.removeItem(ROLE_KEY),
  clearAuth: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ROLE_KEY);
  },
};
