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

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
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

/**
 * fetch wrapper: sends cookies, parses JSON, throws ApiError with the backend message,
 * and retries once after refreshing an expired session.
 */
export async function api<T>(path: string, options: { method?: string; body?: unknown; retry?: boolean } = {}): Promise<ApiResponse<T>> {
  const { method = "GET", body, retry = true } = options;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include", // auth lives in httpOnly cookies
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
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
