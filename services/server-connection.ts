import { ApiError, api } from "@/services/api";

export const WAKE_RETRY_DEFAULTS = {
  maxRetries: 3,
  delayMs: 30000,
  perAttemptTimeoutMs: 20000,
} as const;

export class WakeRetryCancelledError extends Error {
  constructor() {
    super("Conexión cancelada por el usuario");
    this.name = "WakeRetryCancelledError";
  }
}

/** Permite cancelar la espera entre reintentos o forzar un reintento inmediato. */
export class WakeRetryController {
  private cancelled = false;
  private wake: (() => void) | null = null;

  get isCancelled() {
    return this.cancelled;
  }

  cancel() {
    this.cancelled = true;
    this.wake?.();
  }

  retryNow() {
    this.wake?.();
  }

  _setWake(fn: () => void) {
    this.wake = fn;
  }

  _clearWake() {
    this.wake = null;
  }
}

export function isRetryableConnectionError(error: unknown): boolean {
  return error instanceof ApiError && error.retryable;
}

export function getConnectionErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return "Ocurrió un error inesperado al conectar con el servidor.";
}

export function getLoginErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.kind === "unauthorized") return "Usuario o contraseña incorrectos.";
    if (error.kind === "validation" || error.kind === "conflict") return error.message;
    if (error.kind === "network" || error.kind === "timeout" || error.kind === "server_starting") {
      return "No se pudo conectar con el servidor. Inténtalo de nuevo.";
    }
    return error.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return "Ocurrió un error inesperado. Inténtalo de nuevo.";
}

/** Llama a GET /health para despertar/comprobar el backend (con fallback a GET / en despliegues antiguos). */
export async function checkServerHealth(timeoutMs: number = WAKE_RETRY_DEFAULTS.perAttemptTimeoutMs) {
  try {
    await api.get("/health", { timeoutMs });
    return true;
  } catch (error) {
    if (error instanceof ApiError && error.kind === "not_found") {
      await api.get("/", { timeoutMs });
      return true;
    }
    throw error;
  }
}

export interface WakeRetryOptions {
  maxRetries?: number;
  delayMs?: number;
  perAttemptTimeoutMs?: number;
  controller?: WakeRetryController;
  onAttempt?: (attempt: number, totalAttempts: number) => void;
  /** `retryNumber` va de 1 a `maxRetries` (después del intento fallido). */
  onRetryCountdown?: (secondsLeft: number, retryNumber: number, maxRetries: number) => void;
}

async function waitBeforeRetry(
  delayMs: number,
  controller: WakeRetryController,
  onCountdown: (secondsLeft: number) => void,
): Promise<void> {
  let remainingMs = delayMs;
  onCountdown(Math.ceil(remainingMs / 1000));

  while (remainingMs > 0 && !controller.isCancelled) {
    const chunkMs = Math.min(1000, remainingMs);
    const skipped = await new Promise<boolean>((resolve) => {
      let settled = false;
      const finish = (value: boolean) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        controller._clearWake();
        resolve(value);
      };
      const timer = setTimeout(() => finish(false), chunkMs);
      controller._setWake(() => finish(true));
    });

    if (skipped || controller.isCancelled) return;
    remainingMs -= chunkMs;
    if (remainingMs > 0 && !controller.isCancelled) {
      onCountdown(Math.ceil(remainingMs / 1000));
    }
  }
}

/**
 * Ejecuta una operación con 1 intento inicial + `maxRetries` reintentos cada `delayMs`.
 * Solo reintenta errores de conexión/inicio del servidor (ApiError retryable).
 */
export async function runServerWakeRetry<T>(
  task: (attempt: number, timeoutMs: number) => Promise<T>,
  options: WakeRetryOptions = {},
): Promise<T> {
  const maxRetries = options.maxRetries ?? WAKE_RETRY_DEFAULTS.maxRetries;
  const delayMs = options.delayMs ?? WAKE_RETRY_DEFAULTS.delayMs;
  const timeoutMs = options.perAttemptTimeoutMs ?? WAKE_RETRY_DEFAULTS.perAttemptTimeoutMs;
  const controller = options.controller ?? new WakeRetryController();
  const totalAttempts = maxRetries + 1;

  for (let attempt = 1; attempt <= totalAttempts; attempt++) {
    if (controller.isCancelled) throw new WakeRetryCancelledError();
    options.onAttempt?.(attempt, totalAttempts);

    try {
      return await task(attempt, timeoutMs);
    } catch (error) {
      const canRetry = isRetryableConnectionError(error) && attempt < totalAttempts;
      if (!canRetry) throw error;

      await waitBeforeRetry(delayMs, controller, (secondsLeft) => {
        options.onRetryCountdown?.(secondsLeft, attempt, maxRetries);
      });
      if (controller.isCancelled) throw new WakeRetryCancelledError();
    }
  }

  throw new Error("No se pudo completar la solicitud después de los reintentos.");
}

export function isWakeRetryCancelledError(error: unknown): error is WakeRetryCancelledError {
  return error instanceof WakeRetryCancelledError;
}
