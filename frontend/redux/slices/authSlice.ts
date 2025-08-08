import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AuthState } from "@/models/auth";

const initialState: AuthState = {
  access_token: null,
  user: null,
  loading: false,
  error: null,
};
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    authStart(state) {
      state.loading = true;
      state.error = null;
    },
    authSuccess(
      state,
      action: PayloadAction<{
        access_token: string;
        user: {id: string; email: string; username: string; mobile: string };
      }>
    ) {
      state.access_token = action.payload.access_token;
      state.user = action.payload.user
      state.loading = false;
      state.error = null;
    },
    authFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
    logout(state) {
      state.access_token = null;
      state.user = null;
      state.loading = false;
      state.error = null;
    },
  },
});

export const { authStart, authSuccess, authFailure, logout } =
  authSlice.actions;
export default authSlice.reducer;
