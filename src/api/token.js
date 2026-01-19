// src/api/token.js
export const Token = {
  getAccess() {
    return localStorage.getItem("access_token");
  },
  getRefresh() {
    return localStorage.getItem("refresh_token");
  },
  setTokens(access, refresh) {
    if (access) localStorage.setItem("access_token", access);
    if (refresh) localStorage.setItem("refresh_token", refresh);
  },
  remove() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user_role");
    localStorage.removeItem("user_id");
    localStorage.removeItem("user_phone");
  },
};
