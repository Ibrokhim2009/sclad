// src/api/axiosInstance.js
import axios from "axios";
import { Token } from "./token";

const API_URL = "http://127.0.0.1:8000/api/v1";

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

let isRefreshing = false;
let subscribers = [];

const onTokenRefreshed = (token) => {
  subscribers.forEach((cb) => cb(token));
  subscribers = [];
};

const addSubscriber = (cb) => subscribers.push(cb);

// Добавляем токен в запросы
api.interceptors.request.use((config) => {
  const token = Token.getAccess();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Главный интерцептор
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (!error.response) return Promise.reject(error);

    const data = error.response.data;

    // Это точно ошибка доступа/авторизации?
    const isAccessDenied =
      data?.status === false &&
      (String(data.message || "")
        .toLowerCase()
        .includes("доступ запрещён") ||
        String(data.message || "")
          .toLowerCase()
          .includes("только бухгалтер") ||
        String(data.message || "").includes("бухгалтер") ||
        String(data.message || "")
          .toLowerCase()
          .includes("недостаточно прав"));

    const isTokenError =
      data?.status === false &&
      (String(data.message || "")
        .toLowerCase()
        .includes("токен") ||
        String(data.message || "")
          .toLowerCase()
          .includes("expired") ||
        String(data.message || "")
          .toLowerCase()
          .includes("invalid token"));

    const shouldTryRefresh =
      (isAccessDenied || isTokenError) && !originalRequest._retry;

    // Попытка обновить токен
    if (shouldTryRefresh) {
      if (isRefreshing) {
        return new Promise((resolve) => {
          addSubscriber((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            resolve(api(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = Token.getRefresh();

      if (!refreshToken) {
        logoutAndRedirect();
        return Promise.reject(error);
      }

      try {
        console.log("Токен протух → обновляем...");
        const refreshResp = await axios.post(
          API_URL,
          {
            jsonrpc: "2.0",
            method: "refresh.token",
            params: {},
            id: Date.now(),
          },
          {
            headers: {
              Authorization: `Bearer ${refreshToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        const newAccess =
          refreshResp.data?.result?.data?.access_token ||
          refreshResp.data?.data?.access_token ||
          refreshResp.data?.access_token;

        const newRefresh =
          refreshResp.data?.result?.data?.refresh_token ||
          refreshResp.data?.data?.refresh_token ||
          refreshResp.data?.refresh_token;

        if (!newAccess) throw new Error("Нет access_token в ответе");

        Token.setTokens(newAccess, newRefresh || refreshToken);
        console.log("Токен обновлён успешно");

        api.defaults.headers.common["Authorization"] = `Bearer ${newAccess}`;
        onTokenRefreshed(newAccess);

        // Повторяем оригинальный запрос с новым токеном
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return api(originalRequest);
      } catch (e) {
        console.error("Не удалось обновить токен → логаут");
        logoutAndRedirect();
        return Promise.reject(e);
      } finally {
        isRefreshing = false;
      }
    }

    // Если мы уже обновили токен, а сервер ВСЁ РАВНО говорит "Доступ запрещён" или "Только бухгалтер"
    // → значит, пользователь больше не имеет прав (сменили роль, заблокировали и т.д.)
    if (originalRequest._retry && isAccessDenied) {
      console.warn(
        "После обновления токена доступ всё ещё запрещён → разлогиниваем"
      );
      logoutAndRedirect();
      return Promise.reject(new Error("Недостаточно прав"));
    }

    return Promise.reject(error);
  }
);

// Функция разлогина и редирект
function logoutAndRedirect() {
  Token.remove();
  // Подстрой под свой роутинг
  if (window.location.pathname !== "/login") {
    window.location.href = "/login";
  }
}

export default api;
