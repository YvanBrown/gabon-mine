const DEFAULT_API_BASE_URL = "/api/backend";
const DEFAULT_DEV_PROXY_BASE_URL = "/backend";
const ACCESS_TOKEN_STORAGE_KEY = "odg_api_access_token";
const REFRESH_TOKEN_STORAGE_KEY = "odg_api_refresh_token";

const devBaseUrl = import.meta.env.VITE_API_BASE_URL_DEV || DEFAULT_DEV_PROXY_BASE_URL;
const prodBaseUrl = import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL;

export const API_BASE_URL = (import.meta.env.DEV ? devBaseUrl : prodBaseUrl).replace(
  /\/+$/,
  ""
);

type TokenSource = "env" | "local" | "none";

interface ApiRequestOptions {
  skipAuthRefresh?: boolean;
  includeAuth?: boolean;
}

interface RefreshTokenResponse {
  access_token?: string;
  refresh_token?: string;
}

export class ApiError extends Error {
  status: number;
  body?: string;

  constructor(message: string, status: number, body?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

const isBrowser = () => typeof window !== "undefined";

const getStoredValue = (key: string): string | null => {
  if (!isBrowser()) return null;

  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const setStoredValue = (key: string, value: string | null) => {
  if (!isBrowser()) return;

  if (!value) {
    window.localStorage.removeItem(key);
    return;
  }

  window.localStorage.setItem(key, value);
};

export const getApiTokenSource = (): TokenSource => {
  if (import.meta.env.VITE_API_TOKEN) return "env";
  if (getStoredValue(ACCESS_TOKEN_STORAGE_KEY)) return "local";
  return "none";
};

export const getApiAccessToken = (): string | null => {
  return import.meta.env.VITE_API_TOKEN || getStoredValue(ACCESS_TOKEN_STORAGE_KEY);
};

export const getApiRefreshToken = (): string | null => {
  return getStoredValue(REFRESH_TOKEN_STORAGE_KEY);
};

export const setApiAccessToken = (token: string | null) => {
  setStoredValue(ACCESS_TOKEN_STORAGE_KEY, token);
};

export const setApiRefreshToken = (token: string | null) => {
  setStoredValue(REFRESH_TOKEN_STORAGE_KEY, token);
};

export const setApiAuthTokens = (accessToken: string, refreshToken?: string | null) => {
  setApiAccessToken(accessToken);
  if (typeof refreshToken !== "undefined") {
    setApiRefreshToken(refreshToken);
  }
};

export const clearApiAuthTokens = () => {
  setApiAccessToken(null);
  setApiRefreshToken(null);
};

const toUrl = (path: string) => {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
};

const buildHeaders = (
  body: BodyInit | null | undefined,
  init?: HeadersInit,
  forceToken?: string | null,
  includeAuth = true
) => {
  const headers = new Headers(init);
  const token = forceToken ?? getApiAccessToken();

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  if (includeAuth && token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (body && !(body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return headers;
};

const parseResponseBody = async <T>(response: Response): Promise<T> => {
  const rawBody = await response.text();
  if (!rawBody) return undefined as T;

  try {
    return JSON.parse(rawBody) as T;
  } catch {
    return rawBody as T;
  }
};

const refreshAccessToken = async (): Promise<string | null> => {
  const refreshToken = getApiRefreshToken();
  if (!refreshToken) return null;

  const response = await fetch(toUrl("/auth/refresh"), {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });

  if (!response.ok) {
    clearApiAuthTokens();
    return null;
  }

  const payload = await parseResponseBody<RefreshTokenResponse>(response);
  const nextAccessToken = payload?.access_token || null;
  const nextRefreshToken = payload?.refresh_token;

  if (!nextAccessToken) {
    clearApiAuthTokens();
    return null;
  }

  setApiAccessToken(nextAccessToken);
  if (typeof nextRefreshToken === "string") {
    setApiRefreshToken(nextRefreshToken);
  }

  return nextAccessToken;
};

export async function apiRequest<T = unknown>(
  path: string,
  init: RequestInit = {},
  options: ApiRequestOptions = {}
): Promise<T> {
  const includeAuth = options.includeAuth !== false;
  const url = toUrl(path);
  const method = init.method || "GET";
  const headers = buildHeaders(init.body, init.headers, null, includeAuth);

  let response = await fetch(url, { ...init, headers });

  const canAttemptRefresh =
    response.status === 401 &&
    includeAuth &&
    !options.skipAuthRefresh &&
    !import.meta.env.VITE_API_TOKEN &&
    Boolean(getApiRefreshToken());

  if (canAttemptRefresh) {
    const refreshedToken = await refreshAccessToken();
    if (refreshedToken) {
      const retryHeaders = buildHeaders(
        init.body,
        init.headers,
        refreshedToken,
        includeAuth
      );
      response = await fetch(url, { ...init, headers: retryHeaders });
    }
  }

  if (!response.ok) {
    const rawBody = await response.text();
    throw new ApiError(
      `API request failed (${method} ${url}): ${response.status}`,
      response.status,
      rawBody
    );
  }

  return parseResponseBody<T>(response);
}
