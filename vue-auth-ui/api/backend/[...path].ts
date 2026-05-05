/// <reference types="node" />

type IncomingRequest = {
  method: string;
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
  return !path.startsWith("api/auth/");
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
  const backendBaseUrl = process.env.BACKEND_API_BASE_URL || DEFAULT_BACKEND_BASE_URL;
  const serviceToken = process.env.BACKEND_API_TOKEN || null;
  const rawPath = toPath(req.query?.path);
  const sanitizedPath = rawPath.replace(/^\/+/, "");
  const targetUrl = buildTargetUrl(req, backendBaseUrl);

  const injectToken = shouldInjectServiceToken(req, sanitizedPath) ? serviceToken : null;
  const headers = toForwardHeaders(req, injectToken);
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
