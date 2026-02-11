export var ErrorCode;
(function (ErrorCode) {
    ErrorCode["BROWSER_LAUNCH_FAILED"] = "BROWSER_LAUNCH_FAILED";
    ErrorCode["NAVIGATION_TIMEOUT"] = "NAVIGATION_TIMEOUT";
    ErrorCode["RENDER_STABILIZATION_FAILED"] = "RENDER_STABILIZATION_FAILED";
    ErrorCode["EXTRACTION_FAILED"] = "EXTRACTION_FAILED";
    ErrorCode["ADAPTER_PREPARATION_FAILED"] = "ADAPTER_PREPARATION_FAILED";
    ErrorCode["MEMORY_LIMIT_EXCEEDED"] = "MEMORY_LIMIT_EXCEEDED";
    ErrorCode["UNKNOWN_ERROR"] = "UNKNOWN_ERROR";
})(ErrorCode || (ErrorCode = {}));
export class EngineError extends Error {
    code;
    retryable;
    constructor(message, code, retryable = false) {
        super(message);
        this.name = 'EngineError';
        this.code = code;
        this.retryable = retryable;
        Object.setPrototypeOf(this, EngineError.prototype);
    }
    static fromError(err) {
        if (err instanceof EngineError)
            return err;
        const message = err instanceof Error ? err.message : String(err);
        return new EngineError(message, ErrorCode.UNKNOWN_ERROR, true);
    }
}
//# sourceMappingURL=EngineError.js.map