export interface AuthFormData {
  username?: string;
  email: string;
  password: string;
  mobile?: string;
}

export interface AuthState {
  access_token: string | null;
  user: {
    id: string;
    email: string;
    username: string;
    mobile: string;
  } | null;
  loading: boolean;
  error: string | null;
}
