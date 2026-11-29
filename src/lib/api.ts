import type { Meta } from "@/types/api";

/** Base URL of the Express API. Override with VITE_API_URL in Frontend/.env */
export const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:5000/api/v1";

/** Error thrown for non-2xx responses; `code` mirrors the backend's machine-readable code. */
export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: Meta;
}

interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** plain object → JSON; FormData → multipart (file uploads) */
  body?: unknown;
  /** appended as ?key=value; empty values are skipped */
  params?: Record<string, string | number | undefined | null>;
  retry?: boolean;
}

let refreshing: Promise<boolean> | null = null;

/** Uses the refresh-token cookie to get a new access-token cookie. */
const refreshSession = () => {
  refreshing ??= fetch(`${API_URL}/auth/refresh-token`, { method: "POST", credentials: "include" })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

const buildUrl = (path: string, params?: ApiOptions["params"]) => {
  const url = `${API_URL}${path}`;
  if (!params) return url;
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "all") qs.set(k, String(v));
  });
  const s = qs.toString();
  return s ? `${url}?${s}` : url;
};

/**
 * fetch wrapper: sends cookies, parses JSON, throws ApiError with the backend message,
 * and retries once after refreshing an expired session.
 */
export async function api<T>(path: string, options: ApiOptions = {}): Promise<ApiResponse<T>> {
  const { method = "GET", body, params, retry = true } = options;
  const isForm = body instanceof FormData;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      credentials: "include", // auth lives in httpOnly cookies
      headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Can't reach the server. Is the backend running?", 0, "NETWORK_ERROR");
  }

  const isAuthCall = path.startsWith("/auth/");
  if (response.status === 401 && retry && !isAuthCall && (await refreshSession())) {
    return api<T>(path, { ...options, retry: false });
  }

  const json = await response.json().catch(() => null);
  if (!response.ok) {
    // zod errors come back as a list; surface the first readable one
    const zodMessage = Array.isArray(json?.errorSource) ? json.errorSource[0]?.message : undefined;
    const message = json?.message === "Zod Error" && zodMessage ? zodMessage : json?.message;
    throw new ApiError(message || `Request failed (${response.status})`, response.status, json?.code);
  }
  return json as ApiResponse<T>;
}

/** Builds the multipart body the backend expects: JSON in "data" + files. */
export function toFormData(data: Record<string, unknown>, files?: { field: string; files: File[] }) {
  const form = new FormData();
  form.append("data", JSON.stringify(data));
  files?.files.forEach((f) => form.append(files.field, f));
  return form;
}

/** Readable message from any thrown value. */
export const errorMessage = (error: unknown, fallback = "Something went wrong") =>
  error instanceof Error ? error.message : fallback;
