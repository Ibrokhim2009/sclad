// src/api/rpcClient.js
import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "http://127.0.0.1:8000/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

let accessToken = null;
let refreshToken = null;

export const setTokens = ({ access, refresh }) => {
  accessToken = access;
  refreshToken = refresh;
};

axiosInstance.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers["Authorization"] = `Bearer ${accessToken}`;
  }
  return config;
});

axiosInstance.interceptors.response.use(
  async (response) => {
    if (response.data?.status === false && refreshToken) {
      console.log("Access token expired, refreshing...");
      try {
        const refreshResponse = await axios.post(
          "/",
          { method: "refresh.token", params: {} },
          {
            headers: {
              Authorization: `Bearer ${refreshToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        const newAccessToken = refreshResponse.data.data.access_token;
        accessToken = newAccessToken;

        const originalRequest = response.config;
        originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
        return axiosInstance(originalRequest);
      } catch (err) {
        console.error("Refresh token invalid or expired", err);
        return Promise.reject(err);
      }
    }

    return response;
  },
  (error) => Promise.reject(error)
);

export default axiosInstance;
