export enum ErrorCode {
  BROWSER_LAUNCH_FAILED = 'BROWSER_LAUNCH_FAILED',
  NAVIGATION_TIMEOUT = 'NAVIGATION_TIMEOUT',
  RENDER_STABILIZATION_FAILED = 'RENDER_STABILIZATION_FAILED',
  EXTRACTION_FAILED = 'EXTRACTION_FAILED',
  ADAPTER_PREPARATION_FAILED = 'ADAPTER_PREPARATION_FAILED',
  MEMORY_LIMIT_EXCEEDED = 'MEMORY_LIMIT_EXCEEDED',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export class EngineError extends Error {
  public readonly code: ErrorCode;
  public readonly retryable: boolean;

  constructor(message: string, code: ErrorCode, retryable: boolean = false) {
    super(message);
    this.name = 'EngineError';
    this.code = code;
    this.retryable = retryable;
    Object.setPrototypeOf(this, EngineError.prototype);
  }

  public static fromError(err: unknown): EngineError {
    if (err instanceof EngineError) return err;
    const message = err instanceof Error ? err.message : String(err);
    return new EngineError(message, ErrorCode.UNKNOWN_ERROR, true);
  }
}
