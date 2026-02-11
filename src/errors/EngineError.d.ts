export declare enum ErrorCode {
    BROWSER_LAUNCH_FAILED = "BROWSER_LAUNCH_FAILED",
    NAVIGATION_TIMEOUT = "NAVIGATION_TIMEOUT",
    RENDER_STABILIZATION_FAILED = "RENDER_STABILIZATION_FAILED",
    EXTRACTION_FAILED = "EXTRACTION_FAILED",
    ADAPTER_PREPARATION_FAILED = "ADAPTER_PREPARATION_FAILED",
    MEMORY_LIMIT_EXCEEDED = "MEMORY_LIMIT_EXCEEDED",
    UNKNOWN_ERROR = "UNKNOWN_ERROR"
}
export declare class EngineError extends Error {
    readonly code: ErrorCode;
    readonly retryable: boolean;
    constructor(message: string, code: ErrorCode, retryable?: boolean);
    static fromError(err: unknown): EngineError;
}
//# sourceMappingURL=EngineError.d.ts.map