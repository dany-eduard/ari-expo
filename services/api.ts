import { ShowAlert } from "@/components/alert";
import { API_URL } from "@/constants/config";
import { setStorageItemAsync } from "@/hooks/useStorageState";
import * as SecureStore from "expo-secure-store";
import { decodeJwt } from "jose";
import { Platform } from "react-native";
import { navigationState } from "./navigation.state";

export const DEFAULT_REQUEST_TIMEOUT_MS = 20000;

export type ApiErrorKind =
  | "network"
  | "timeout"
  | "server_starting"
  | "server_error"
  | "unauthorized"
  | "forbidden"
  | "validation"
  | "not_found"
  | "conflict"
  | "unknown";

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  /** Indica si la operación puede reintentarse de forma segura (red, timeout, servicio arrancando). */
  readonly retryable: boolean;

  constructor(
    kind: ApiErrorKind,
    message: string,
    options: { status?: number; retryable?: boolean; cause?: unknown } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = options.status;
    this.retryable = options.retryable ?? false;
    if (options.cause !== undefined) {
      (this as Error & { cause?: unknown }).cause = options.cause;
    }
  }
}

export interface ApiRequestOptions extends RequestInit {
  rawResponse?: boolean;
  timeoutMs?: number;
}

async function validateToken(token: string) {
  if (!token) return false;

  try {
    const payload = decodeJwt(token);
    console.log("Expira en:", new Date(payload.exp! * 1000).toLocaleString());

    if (payload.exp && payload.exp < Date.now() / 1000) {
      console.warn("Sesión expirada");
      await removeToken();
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error al validar el token:", error);
    await removeToken();
    return false;
  }
}

async function getToken() {
  if (Platform.OS === "web") {
    try {
      if (typeof localStorage !== "undefined") {
        return localStorage.getItem("session");
      }
    } catch (e) {
      console.error("Local storage is unavailable:", e);
    }
  } else {
    try {
      return await SecureStore.getItemAsync("session");
    } catch (e) {
      console.error("SecureStore is unavailable:", e);
    }
  }
  return null;
}

async function removeToken() {
  await setStorageItemAsync("session", null);
  await setStorageItemAsync("user", null);
}

async function readResponseBody(response: Response): Promise<any> {
  const text = await response.text().catch(() => "");
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function extractErrorMessage(body: unknown): string | undefined {
  if (!body || typeof body !== "object") return undefined;
  const message = (body as { message?: unknown }).message;
  if (Array.isArray(message)) return message.map(String).join(". ");
  if (typeof message === "string" && message.trim()) return message.trim();
  return undefined;
}

function createHttpError(status: number, body: unknown, isLoginEndpoint: boolean): ApiError {
  const serverMessage = extractErrorMessage(body);

  if (status === 401) {
    return new ApiError(
      "unauthorized",
      isLoginEndpoint ? serverMessage || "Usuario o contraseña incorrectos." : "Tu sesión ha expirado. Inicia sesión nuevamente.",
      { status, retryable: false },
    );
  }

  if (status === 403) {
    return new ApiError("forbidden", serverMessage || "No tienes permisos suficientes para realizar esta acción.", {
      status,
      retryable: false,
    });
  }

  if (status === 404) {
    return new ApiError("not_found", serverMessage || "No se encontró el recurso solicitado.", {
      status,
      retryable: false,
    });
  }

  if (status === 409) {
    return new ApiError("conflict", serverMessage || "La solicitud entra en conflicto con el estado actual.", {
      status,
      retryable: false,
    });
  }

  if (status === 400 || status === 422) {
    return new ApiError("validation", serverMessage || "Los datos enviados no son válidos.", {
      status,
      retryable: false,
    });
  }

  // 408 y errores de gateway típicos de Render cuando la instancia está arrancando.
  if (status === 408 || status === 502 || status === 503 || status === 504) {
    return new ApiError(
      "server_starting",
      serverMessage || "El servidor está iniciando o tardando en responder. Inténtalo de nuevo en unos segundos.",
      { status, retryable: true },
    );
  }

  if (status >= 500) {
    return new ApiError("server_error", serverMessage || "El servidor tuvo un problema interno. Inténtalo de nuevo.", {
      status,
      retryable: false,
    });
  }

  return new ApiError("unknown", serverMessage || `Error en la solicitud (${status}).`, { status, retryable: false });
}

export { API_URL, getToken };

export const api = {
  async request(endpoint: string, options: ApiRequestOptions = {}): Promise<any> {
    const { rawResponse = false, timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS, ...fetchOptions } = options;

    // Normalize endpoint to ensure it starts with /
    const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const isLoginEndpoint = normalizedEndpoint.startsWith("/auth/login");

    const toExclude =
      ["/auth/login", "/auth/sign-in", "/auth/sign-up", "/auth/register", "/congregations?limit=", "/health"].some(
        (path) => normalizedEndpoint.startsWith(path),
      ) ||
      (normalizedEndpoint === "/") ||
      (normalizedEndpoint === "/congregations" && fetchOptions.method === "GET");

    const headers: Record<string, string> = {
      ...((fetchOptions.headers as Record<string, string>) || {}),
    };

    // Solo enviar Content-Type cuando hay body. En GET/HEAD sin body esto evita
    // un preflight OPTIONS innecesario (crítico para despertar Render con GET /health,
    // ya que un preflight a una instancia dormida falla antes de enviar la petición real).
    const hasBody = fetchOptions.body !== undefined && fetchOptions.body !== null && fetchOptions.body !== "";
    const hasContentType = Object.keys(headers).some((key) => key.toLowerCase() === "content-type");
    if (hasBody && !hasContentType) {
      headers["Content-Type"] = "application/json";
    }

    const token = await getToken();

    console.log(`[API] Token retrieved: ${token ? "yes" : "no"}, endpoint: ${normalizedEndpoint}`);

    if (!toExclude) {
      if (token) {
        const isValid = await validateToken(token);
        if (isValid) {
          headers["Authorization"] = `Bearer ${token}`;
        } else {
          console.log("[API] Token validation failed");
          throw new ApiError("unauthorized", "Tu sesión ha expirado. Inicia sesión nuevamente.", { status: 401 });
        }
      } else {
        console.log("[API] No token found for protected endpoint");
        throw new ApiError("unauthorized", "Tu sesión ha expirado. Inicia sesión nuevamente.", { status: 401 });
      }
    }

    const controller = new AbortController();
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);

    const externalSignal = fetchOptions.signal;
    const onExternalAbort = () => controller.abort();
    if (externalSignal) {
      if (externalSignal.aborted) {
        controller.abort();
      } else {
        externalSignal.addEventListener?.("abort", onExternalAbort);
      }
    }

    let response: Response;
    try {
      response = await fetch(`${API_URL}${normalizedEndpoint}`, {
        ...fetchOptions,
        headers,
        signal: controller.signal,
      });
    } catch (error) {
      if (timedOut) {
        throw new ApiError("timeout", "El servidor está tardando en responder.", {
          retryable: true,
          cause: error,
        });
      }
      if (externalSignal?.aborted) {
        throw new ApiError("network", "La solicitud fue cancelada.", { retryable: false, cause: error });
      }
      throw new ApiError("network", "No se pudo conectar con el servidor. Revisa tu conexión.", {
        retryable: true,
        cause: error,
      });
    } finally {
      clearTimeout(timeoutId);
      externalSignal?.removeEventListener?.("abort", onExternalAbort);
    }

    console.log(`[API] ${fetchOptions.method || "GET"} ${normalizedEndpoint} - Status: ${response.status}`);

    if (!response.ok) {
      const body = await readResponseBody(response);
      const apiError = createHttpError(response.status, body, isLoginEndpoint);

      if (!isLoginEndpoint) {
        if (response.status === 401) {
          ShowAlert("No autorizado", "Parece que tu sesión ha expirado. Por favor, inicia sesión nuevamente.");
          await removeToken();
          navigationState.setPath("/auth/sign-in");
        } else if (response.status === 403) {
          ShowAlert("Acceso denegado", "No tienes permisos suficientes para realizar esta acción.");
        }
      }

      throw apiError;
    }

    if (rawResponse) {
      return response;
    }

    // Some endpoints might return empty response for 204 No Content
    if (response.status === 204) {
      return null;
    }

    const body = await readResponseBody(response);
    if (body === null) return null;
    if (typeof body === "string") {
      throw new ApiError("server_error", "Respuesta inesperada del servidor.", { status: response.status });
    }
    return body;
  },

  get(endpoint: string, options: ApiRequestOptions = {}) {
    return this.request(endpoint, { ...options, method: "GET" });
  },

  getRaw(endpoint: string, options: ApiRequestOptions = {}) {
    return this.request(endpoint, { ...options, method: "GET", rawResponse: true });
  },

  post(endpoint: string, body?: any, options: ApiRequestOptions = {}) {
    return this.request(endpoint, {
      ...options,
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    });
  },

  put(endpoint: string, body?: any, options: ApiRequestOptions = {}) {
    return this.request(endpoint, {
      ...options,
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    });
  },

  patch(endpoint: string, body?: any, options: ApiRequestOptions = {}) {
    return this.request(endpoint, {
      ...options,
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    });
  },

  delete(endpoint: string, options: ApiRequestOptions = {}) {
    return this.request(endpoint, { ...options, method: "DELETE" });
  },
};
