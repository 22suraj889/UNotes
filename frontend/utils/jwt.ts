import { AppDispatch } from "@/redux/store";
import { jwtVerify } from "jose";
import { jwtDecode, JwtPayload } from "jwt-decode";
import {
  removeTokenFromCookiesAndUserFromLS,
  setTokenToCookiesAndLocalStorage,
} from "./token";
import { logout } from "@/redux/slices/authSlice";
import { refreshTokenAPI } from "@/apis/authApi";
import type { AxiosResponse } from "axios/index";

const JWT_SECRET = new TextEncoder().encode("token");

export async function verifyJwtToken(token: string): Promise<boolean> {
  try {
    await jwtVerify(token, JWT_SECRET);
    return true;
  } catch (error) {
    return false;
  }
}

export const getTokenExpiryTime = (token: string): number | null => {
  try {
    const decodedData = jwtDecode<JwtPayload>(token);
    if (decodedData && decodedData.exp) {
      return decodedData.exp * 1000;
    }
  } catch (error) {
    console.error("Invalid JWT token:", error);
  }
  return null;
};

// export const setupAutoLogout = (token: string, dispatch: AppDispatch) => {
//   const tokenExpiryTime = getTokenExpiryTime(token);
//   if (tokenExpiryTime) {
//     const currentTime = Date.now();
//     const timeUntilTokenExpire = tokenExpiryTime - currentTime;
//     if (timeUntilTokenExpire > 0) {
//       setTimeout(() => {
//         removeTokenFromCookiesAndUserFromLS();
//         dispatch(logout());
//       }, timeUntilTokenExpire);
//     } else {
//       // Token already expired
//       removeTokenFromCookiesAndUserFromLS();
//       dispatch(logout());
//     }
//   }
// };

export const refreshToken = (token: string, dispatch: AppDispatch, router: any) => {
  const tokenExpiryTime = getTokenExpiryTime(token);
  if (tokenExpiryTime) {
    const currentTime = Date.now();
    const timeUntilTokenExpire = tokenExpiryTime - currentTime;
    let refreshTokenCount = (60 * 60 * 24 * 7) / timeUntilTokenExpire;
    if (timeUntilTokenExpire > 0) {
      let refreshIntervalId: NodeJS.Timeout | null = setInterval(async () => {
        try {
          const response = (await refreshTokenAPI()) as AxiosResponse<{
            status: number;
            refresh_token: string;
          }>;
          if (response.status === 200 && response.data.refresh_token) {
            setTokenToCookiesAndLocalStorage(response.data.refresh_token, null);
            --refreshTokenCount;

            // If refresh token count is 0 that means we can't refresh the token again, so in that remove token from cookie and user from localstorage and navigate to login page
            if (refreshTokenCount === 0) {
              clearTokenRefresh(refreshIntervalId);
              removeTokenFromCookiesAndUserFromLS();
              dispatch(logout());
              router.push("/login");
            }
          } else {
            console.log("Invalid refresh token");
            clearTokenRefresh(refreshIntervalId);
            removeTokenFromCookiesAndUserFromLS();
            dispatch(logout());
            router.push("/login");
          }
        } catch (error) {
          console.log("Token refresh failed!");
          clearTokenRefresh(refreshIntervalId);
          removeTokenFromCookiesAndUserFromLS();
          dispatch(logout());
          router.push("/login");
        }
      }, timeUntilTokenExpire * 1000);
    } else {
      removeTokenFromCookiesAndUserFromLS();
      dispatch(logout());
      router.push("/login");
    }
  }
};

export const clearTokenRefresh = (refreshIntervalId: NodeJS.Timeout | null) => {
  if (refreshIntervalId !== null) {
    clearInterval(refreshIntervalId);
    refreshIntervalId = null;
  }
}