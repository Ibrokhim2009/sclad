// src/api/refreshToken.js
import axios from "axios";
import { Token } from "./token";

const API_URL = "http://127.0.0.1:8000/api/v1";

let isRefreshing = false;

export const refreshToken = async () => {
  const refresh = Token.getRefresh();
  if (!refresh || isRefreshing) return false;

  isRefreshing = true;

  try {
    const resp = await axios.post(
      API_URL,
      {
        jsonrpc: "2.0",
        method: "refresh.token",
          params: {},
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${refresh}`,
        },
      }
    );

    const data = resp.data;

    if (data.result?.status === false || data.status === false) {
      Token.remove();
      return false;
    }

    const access = data.result?.data?.access_token || data.data?.access_token;
    const newRefresh =
      data.result?.data?.refresh_token || data.data?.refresh_token;

    if (access) {
      Token.setTokens(access, newRefresh || refresh);
      return true;
    }

    Token.remove();
    return false;
  } catch (err) {
    console.error("Refresh token failed:", err);
    Token.remove();
    return false;
  } finally {
    isRefreshing = false;
  }
};
