import { AppDispatch } from "../store";
import {
  authStart,
  authSuccess,
  authFailure,
  logout,
} from "../slices/authSlice";
import {
  loginUserAPI,
  loginWithGoogleAPI,
  registerUserAPI,
} from "@/apis/authApi";
import { AuthFormData } from "@/models/auth";
import {
  removeTokenFromCookiesAndUserFromLS,
  scheduleTokenRefresh,
  setTokenToCookiesAndLocalStorage,
  stopTokenIntervals,
} from "@/utils/token";
import type { AxiosResponse } from "axios/index";
import { refreshToken } from "@/utils/jwt";

export const registerUser =
  (formData: AuthFormData, router: any) => async (dispatch: AppDispatch) => {
    try {
      dispatch(authStart());
      const response = (await registerUserAPI(formData)) as AxiosResponse<{
        access_token: string;
        user: { id: string; username: string; email: string; mobile: string };
      }>;
      console.log(response);
      // Setting token in cookies and user in local storage
      const access_token = response.data.access_token;
      const user = response.data.user;
      setTokenToCookiesAndLocalStorage(access_token, {
        id: user.id,
        username: user.username,
        email: user.email,
      });

      // Set token intervals for auto-refresh of access token
      scheduleTokenRefresh();
      dispatch(authSuccess({ access_token: access_token, user: user }));
      refreshToken(access_token, dispatch, router);
      router.push("/");
    } catch (err: any) {
      dispatch(authFailure(err.message || "Register Failed!"));
    }
  };

export const loginUser =
  (formData: AuthFormData, router: any) => async (dispatch: AppDispatch) => {
    try {
      dispatch(authStart());
      const response = (await loginUserAPI(formData)) as AxiosResponse<{
        access_token: string;
        user: { id: string; username: string; email: string; mobile: string };
      }>;
      console.log(response);

      // Setting token in cookies and user in local storage
      const access_token = response.data.access_token;
      const user = response.data.user;
      setTokenToCookiesAndLocalStorage(access_token, user);

      // Set token intervals for auto-refresh of access token
      scheduleTokenRefresh();
      dispatch(authSuccess({ access_token: access_token, user: user }));
      refreshToken(access_token, dispatch, router);
      router.push("/");
    } catch (err: any) {
      dispatch(authFailure(err.message || "Login Failed"));
    }
  };

export const googleLogin =
  (router: any, token: string) => async (dispatch: AppDispatch) => {
    try {
      dispatch(authStart());
      const response = (await loginWithGoogleAPI(token)) as AxiosResponse<{
        access_token: string;
        user: { id: string; username: string; email: string; mobile: string };
      }>;
      const access_token = response.data.access_token;
      const user = response.data.user;
      setTokenToCookiesAndLocalStorage(access_token, user);
      scheduleTokenRefresh();
      dispatch(authSuccess({ access_token: access_token, user: user }));
      refreshToken(access_token, dispatch, router);
      router.push("/");
    } catch (error: any) {
      dispatch(authFailure(error.message || "Google login failed!"));
    }
  };

export const logoutUser = (router: any) => async (dispatch: AppDispatch) => {
  try {
    removeTokenFromCookiesAndUserFromLS();
    stopTokenIntervals();
    dispatch(logout()); // clear all the redux state
    router.push("/login");
  } catch (error: any) {
    console.log("Error while logout!");
  }
};
