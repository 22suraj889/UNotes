"use client";

import Cookies from "js-cookie";
import { setCookie, getCookie, deleteCookie } from "cookies-next";
import { refreshTokenAPI } from "@/apis/authApi";
import type { AxiosResponse } from "axios/index";

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";
const USER_KEY = "user"; // key for localStorage

let accessTokenIntervalId: NodeJS.Timeout | null = null;
const isClient = typeof window !== "undefined";

export const scheduleTokenRefresh = () => {
    stopTokenIntervals();

    // Set retry count, if refresh_token api can't be rech
    accessTokenIntervalId = setInterval(async () => {
      try {
        const response = (await refreshTokenAPI()) as AxiosResponse<{
          status: number;
          access_token: string;
        }>;
        if (response.status === 200 && response.data.access_token) {
          Cookies.set(ACCESS_TOKEN_KEY, response.data.access_token, {
            expires: 15,
          }); // 60 seconds
        } else {
          // If refresh token fails, clear browser cookies and redirect to login
          stopTokenIntervals();
          removeTokenFromCookiesAndUserFromLS();
          window.location.href = "/login"; // optional redirect
        }
      } catch (error) {
        // If error occurs, clear c ookies and redirect to login
        stopTokenIntervals();
        removeTokenFromCookiesAndUserFromLS();
        window.location.href = "/login";
      }
    }, 15 * 1000); // 1 minute interval to check token expiry

    return accessTokenIntervalId;
};

export const stopTokenIntervals = () => {
  if (accessTokenIntervalId) clearInterval(accessTokenIntervalId);
};

// Set token in cookies
export const setTokenToCookiesAndLocalStorage = (
  accessToken: string,
  user: { id: string; username: string; email: string } | null
): void => {
  if (isClient) {
    Cookies.set(ACCESS_TOKEN_KEY, accessToken, { expires: 15 }); // 60 seconds
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
};

// Remove token from cookies and localStorage user info
export const removeTokenFromCookiesAndUserFromLS = (): void => {
  if (isClient) {
    Cookies.remove(ACCESS_TOKEN_KEY);
    Cookies.remove(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
};
