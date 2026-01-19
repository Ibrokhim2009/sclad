// src/api/services/auth.js

import { callRPC } from "../rpcClient.js";
import { Token } from "../token";

export const AuthAPI = {
  login: async (phone, password) => {
    const result = await callRPC("login", { phone, password });

    if (result) {
      Token.setTokens(result?.access_token, result?.refresh_token);

      localStorage.setItem("role", result?.user.role || "");

      return { success: true, data: result };
    }

    return {
      error: result,
    };
  },

  me: async () => {
    return await callRPC("auth.me");
  },

  logout: () => {
    Token.remove();
  },
};
