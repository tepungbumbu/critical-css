import { EngineError, ErrorCode } from '../errors/EngineError.js';
export class RemoteUrlAdapter {
    rawUrl;
    constructor(rawUrl) {
        this.rawUrl = rawUrl;
    }
    validate() {
        try {
            new URL(this.rawUrl);
            return { success: true, value: undefined };
        }
        catch (err) {
            return {
                success: false,
                error: new EngineError(`Invalid URL: ${this.rawUrl}`, ErrorCode.ADAPTER_PREPARATION_FAILED)
            };
        }
    }
    async prepare() {
        // Standard URLs don't need special preparation
        return { success: true, value: undefined };
    }
    getUrl() {
        return this.rawUrl;
    }
    async cleanup() {
        // No cleanup needed for remote URLs
    }
}
//# sourceMappingURL=RemoteUrlAdapter.js.map