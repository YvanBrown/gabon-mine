/// <reference types="node" />

type IncomingRequest = {
  method: string;
  url?: string;
  headers: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
};

type OutgoingResponse = {
  statusCode: number;
  setHeader(name: string, value: string): void;
  send(body: string): void;
  status(code: number): OutgoingResponse;
  json(body: unknown): void;
};

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "host",
  "content-length",
]);

const DEFAULT_BACKEND_BASE_URL = "https://api.ogoouedigital.tech/api";

// In-memory token cache (survives multiple requests within the same serverless instance)
let cachedToken: string | null = null;
let tokenExpiresAt = 0;

const cleanEnvValue = (value: string | undefined): string => {
  if (!value) return "";
  const trimmed = value.trim();
  const isQuoted =
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"));
  return isQuoted ? trimmed.slice(1, -1).trim() : trimmed;
};

const normalizeBackendBaseUrl = (value: string | undefined): string => {
  const raw = cleanEnvValue(value);
  if (!raw) return DEFAULT_BACKEND_BASE_URL;

  if (!/^https?:\/\//i.test(raw)) {
    console.error(
      `[auth-proxy] Invalid BACKEND_API_BASE_URL "${raw}". Falling back to ${DEFAULT_BACKEND_BASE_URL}.`
    );
    return DEFAULT_BACKEND_BASE_URL;
  }

  const trimmed = raw.replace(/\/+$/, "");
  if (trimmed.endsWith("/api")) return trimmed;
  return `${trimmed}/api`;
};

async function getServiceToken(backendBaseUrl: string): Promise<string | null> {
  // 1. Static token from env
  const staticToken = cleanEnvValue(process.env.BACKEND_API_TOKEN);
  if (staticToken) return staticToken;

  // 2. Auto-login if credentials are set
  const email = cleanEnvValue(process.env.BACKEND_AUTH_EMAIL);
  const password = cleanEnvValue(process.env.BACKEND_AUTH_PASSWORD);
  if (!email || !password) {
    console.error("[auth-proxy] BACKEND_AUTH_EMAIL or BACKEND_AUTH_PASSWORD not set in env");
    return null;
  }

  // Return cached token if still valid (refresh 60s before expiry)
  if (cachedToken && Date.now() < tokenExpiresAt - 60_000) {
    return cachedToken;
  }

  try {
    const loginUrl = `${backendBaseUrl}/auth/login`;
    const res = await fetch(loginUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(`[auth-proxy] Login failed (${res.status}): ${body}`);
      return null;
    }
    const data = (await res.json()) as { access_token: string; expires_in?: number };
    cachedToken = data.access_token;
    // Default expiry: 30 min (1800s)
    tokenExpiresAt = Date.now() + (data.expires_in ?? 1800) * 1000;
    return cachedToken;
  } catch (err) {
    console.error("[auth-proxy] Login exception:", err);
    return null;
  }
}

const toPath = (pathParam: string | string[] | undefined): string => {
  if (Array.isArray(pathParam)) return pathParam.join("/");
  if (typeof pathParam === "string") return pathParam;
  return "";
};

const buildTargetUrl = (req: IncomingRequest, backendBaseUrl: string): URL => {
  const rawPath = toPath(req.query?.path);
  const base = backendBaseUrl.endsWith("/") ? backendBaseUrl : `${backendBaseUrl}/`;
  const target = new URL(rawPath.replace(/^\/+/, ""), base);

  const query = req.query || {};
  for (const [key, value] of Object.entries(query)) {
    if (key === "path") continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (typeof item === "string") target.searchParams.append(key, item);
      }
      continue;
    }
    if (typeof value === "string") {
      target.searchParams.append(key, value);
    }
  }

  return target;
};

const shouldInjectServiceToken = (req: IncomingRequest, path: string): boolean => {
  const hasAuthorizationHeader = typeof req.headers?.authorization === "string";
  if (hasAuthorizationHeader) return false;
  return !path.startsWith("auth/") && !path.startsWith("api/auth/");
};

const toForwardHeaders = (req: IncomingRequest, injectAuthToken: string | null): Headers => {
  const headers = new Headers();

  for (const [name, value] of Object.entries(req.headers || {})) {
    const lowerName = name.toLowerCase();
    if (HOP_BY_HOP_HEADERS.has(lowerName)) continue;
    if (Array.isArray(value)) {
      headers.set(name, value.join(", "));
      continue;
    }
    if (typeof value === "string") {
      headers.set(name, value);
    }
  }

  if (injectAuthToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${injectAuthToken}`);
  }

  return headers;
};

const toRequestBody = (req: IncomingRequest): BodyInit | undefined => {
  if (req.method === "GET" || req.method === "HEAD") return undefined;
  if (typeof req.body === "string") return req.body;
  if (Buffer.isBuffer(req.body)) return req.body as BodyInit;
  if (req.body && typeof req.body === "object") return JSON.stringify(req.body);
  return undefined;
};

export default async function handler(req: IncomingRequest, res: OutgoingResponse) {
  const backendBaseUrl = normalizeBackendBaseUrl(process.env.BACKEND_API_BASE_URL);
  const rawPath = toPath(req.query?.path);
  const sanitizedPath = rawPath.replace(/^\/+/, "");

  const targetUrl = buildTargetUrl(req, backendBaseUrl);

  // Resolve service token (static env var, or auto-login with credentials)
  const serviceToken = shouldInjectServiceToken(req, sanitizedPath)
    ? await getServiceToken(backendBaseUrl)
    : null;

  const headers = toForwardHeaders(req, serviceToken);
  const body = toRequestBody(req);

  try {
    const upstreamResponse = await fetch(targetUrl, {
      method: req.method,
      headers,
      body,
      redirect: "follow",
    });

    res.statusCode = upstreamResponse.status;

    const contentType = upstreamResponse.headers.get("content-type");
    if (contentType) {
      res.setHeader("content-type", contentType);
    }
    const setCookie = upstreamResponse.headers.get("set-cookie");
    if (setCookie) {
      res.setHeader("set-cookie", setCookie);
    }

    const responseBody = await upstreamResponse.text();
    res.send(responseBody);
  } catch (error) {
    console.error("[backend-proxy] Upstream error:", error);
    res.status(502).json({ error: "Backend proxy error" });
  }
}
