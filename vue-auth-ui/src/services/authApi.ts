export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: {
    email?: string;
    [key: string]: unknown;
  };
}

export interface RefreshResponse {
  access_token?: string;
  refresh_token?: string;
}

export interface MeResponse {
  email?: string;
  [key: string]: unknown;
}

// Toujours passer par le proxy /api/backend (serverless Vercel) ou /backend (Vite dev)
const DEFAULT_API_BASE_URL = "/api/backend";
const DEFAULT_DEV_PROXY_BASE_URL = "/backend";

const devBaseUrl  = import.meta.env.VITE_API_BASE_URL_DEV || DEFAULT_DEV_PROXY_BASE_URL;
const prodBaseUrl = import.meta.env.VITE_API_BASE_URL     || DEFAULT_API_BASE_URL;

const BASE_URL = (import.meta.env.DEV ? devBaseUrl : prodBaseUrl).replace(/\/+$/, "");

const toUrl = (path: string) => {
  return `${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
};

const parseJson = async <T>(response: Response): Promise<T> => {
  const raw = await response.text();
  if (!raw) return {} as T;
  return JSON.parse(raw) as T;
};

const request = async <T>(path: string, init: RequestInit): Promise<T> => {
  const response = await fetch(toUrl(path), {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(init.headers || {}),
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || `Request failed with status ${response.status}`);
  }

  return parseJson<T>(response);
};

export const authApi = {
  login(payload: LoginPayload) {
    return request<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  me(accessToken: string) {
    return request<MeResponse>("/auth/me", {
      method: "GET",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  },

  refresh(refreshToken: string) {
    return request<RefreshResponse>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
  },
};
