import axios from "axios";
import { AuthFormData } from "@/models/auth";

const API_URL = "http://localhost:8000";

export const registerUserAPI = (data: AuthFormData) => {
  return axios.post(`${API_URL}/auth/register`, data, {
    withCredentials: true,
  });
};

export const loginUserAPI = (data: AuthFormData) => {
  return axios.post(`${API_URL}/auth/login`, data, { withCredentials: true });
};

export const refreshTokenAPI = () => {
  return axios.get(`${API_URL}/auth/refresh_token`, { withCredentials: true });
};

export const loginWithGoogleAPI = (token: string) => {
  return axios.post(
    `${API_URL}/auth/google`,
    { token },
    { withCredentials: true }
  );
};
