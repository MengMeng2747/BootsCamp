// ─── api/auth.ts ──────────────────────────────────────────────────────────────
import { api } from "./client";

export interface AdminLoginPayload {
  email: string;
  password: string;
}

export const adminLogin = async (payload: AdminLoginPayload): Promise<any> => {
  const res = await api.post<any>("/admin/login", payload);
  if (res?.token) {
    localStorage.setItem("rms_token", res.token);
  }
  return res;
};

export const adminLogout = (): Promise<string> => {
  localStorage.removeItem("rms_token");
  return api.post<string>("/admin/logout");
};

export interface ResellerLoginPayload {
  email: string;
  password: string;
}

export const resellerLogin = async (payload: ResellerLoginPayload): Promise<any> => {
  const res = await api.post<any>("/login", payload);
  if (res?.token) {
    localStorage.setItem("rms_token", res.token);
  }
  return res;
};

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  shopName: string;
  address: string;
}

export const resellerRegister = (payload: RegisterPayload): Promise<string> =>
  api.post<string>("/register", payload);

export interface MeRes {
  id:       number;
  name:     string;
  email:    string;
  phone:    string;
  address:  string;
  status:   string;
  shopName: string;
  shopSlug: string;
}

export const fetchMe = (): Promise<MeRes> =>
  api.get<MeRes>("/me");