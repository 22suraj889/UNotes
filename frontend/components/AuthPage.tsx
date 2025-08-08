"use client";

import Input from "./Input";
import Button from "./Button";
import { googleLogin, loginUser, registerUser } from "@/redux/actions/authActions";
import { useRouter } from "next/navigation";
import { AuthFormData } from "@/models/auth";
import { useEffect, useState } from "react";
import { useAppDispatch } from "@/redux/hooks";
import { GoogleLogin } from "@react-oauth/google";
import { authFailure } from "@/redux/slices/authSlice";
// import { isTokenValid } from "@/utils/middleware";

function validateEmail(email: string) {
  return /\S+@\S+\.\S+/.test(email);
}

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [authData, setAuthData] = useState<AuthFormData>({
    email: "",
    password: "",
    username: "",
    mobile: "",
  });
  const [error, setError] = useState<string | null>(null);
  const dispatch = useAppDispatch();
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAuthData({ ...authData, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!authData.email) {
      setError("Email is required.");
      return;
    }
    if (!validateEmail(authData.email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!authData.password) {
      setError("Password is required.");
      return;
    }
    if (authData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (!isLogin) {
      if (!authData.username) {
        setError("Full name is required.");
        return;
      }
      if (!authData.mobile) {
        setError("Mobile number is required.");
        return;
      }
      if (!/^\d{10,}$/.test(authData.mobile)) {
        setError("Mobile number must be at least 10 digits.");
        return;
      }
    }

    if (isLogin) dispatch(loginUser(authData, router));
    else dispatch(registerUser(authData, router));
  };

  const handleGoogleLoginSuccess = (credentialResponse: any) => {
    const token = credentialResponse.credential;
    if(token){
      dispatch(googleLogin(router, token));
    } else {
      dispatch(authFailure('Google login failed!'));  
    }  
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-500">
      <div className="bg-white w-[40%] sm:w-[80%] md:w-[30%] lg:w-[25%] border border-gray-300 rounded-xl shadow-md py-8 px-6">
        <div className="flex flex-col items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 text-center">
            {isLogin ? "LOGIN" : "SIGN UP"}
          </h2>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded bg-red-100 border border-red-400 text-red-700 text-sm text-center">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-4 flex flex-col items-center"
        >
          {!isLogin && (
            <Input
              name="username"
              type="text"
              placeholder="Username"
              value={authData.username || ""}
              onChange={handleChange}
              className="w-[90%] px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          )}
          <Input
            name="email"
            type="email"
            placeholder="E-mail"
            value={authData.email || ""}
            onChange={handleChange}
            className="w-[90%] px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <Input
            name="password"
            type="password"
            placeholder="Password"
            value={authData.password || ""}
            onChange={handleChange}
            className="w-[90%] px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          {isLogin && (
            <button
              type="button"
              className="w-[90%] text-right text-xs text-blue-500 hover:underline focus:outline-none mb-2"
              onClick={() =>
                setError("Forgot password functionality coming soon!")
              }
            >
              Forgot password?
            </button>
          )}
          {!isLogin && (
            <Input
              name="mobile"
              type="text"
              placeholder="Mobile"
              value={authData.mobile || ""}
              onChange={handleChange}
              className="w-[90%] px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          )}

          <div className="flex flex-col items-center w-full mt-2 space-y-3">
            <Button
              type="submit"
              className="w-[90%] bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 rounded"
            >
              {isLogin ? "LOGIN" : "CREATE ACCOUNT"}
            </Button>

            <Button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="w-[90%] bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded"
            >
              {isLogin
                ? "Don't have an account? Sign Up"
                : "Already have an account? Login"}
            </Button>

            <Button
              type="button"
              className="w-[90%] bg-red-500 hover:bg-red-600 text-white font-semibold py-2 rounded"
            >
            <GoogleLogin
                  onSuccess={handleGoogleLoginSuccess}
                  onError={() => console.log("Login Failed")}
                />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
