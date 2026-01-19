// src/api/callRPC.js
import api from "./axiosInstance";

export const callRPC = async (method, params = {}) => {
  try {
    const response = await api.post("/", {
      jsonrpc: "2.0",
      method,
      params,
      id: Date.now(),
    });

    const data = response.data;

    // Если JSON-RPC вернул error
    if (data.error) {
      throw new Error(data.error.message || "JSON-RPC ошибка");
    }

    // Если кастомная ошибка (status: false) — интерцептор уже обработал рефреш
    // Если всё ещё ошибка — значит, это не из-за токена
    if (data.status === false) {
      throw new Error(data.message || data.data?.error || "Ошибка сервера");
    }

    return data.result || data.data || data;
  } catch (err) {
    const message =
      err.response?.data?.message ||
      err.response?.data?.error?.message ||
      err.message ||
      "Неизвестная ошибка";

    const error = new Error(message);
    error.isRpcError = true;
    throw error;
  }
};
