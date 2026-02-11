import { EngineError, ErrorCode } from '../errors/EngineError.js';
import http from 'http';
import fs from 'fs';
import path from 'path';
/**
 * Adapter for existing localhost servers.
 * Includes a pre-flight health check.
 */
export class LocalhostAdapter {
    url;
    constructor(url) {
        this.url = url;
    }
    validate() {
        if (!this.url.includes('localhost') && !this.url.includes('127.0.0.1')) {
            return {
                success: false,
                error: new EngineError('LocalhostAdapter requires a localhost URL', ErrorCode.ADAPTER_PREPARATION_FAILED)
            };
        }
        return { success: true, value: undefined };
    }
    async prepare() {
        return new Promise((resolve) => {
            const req = http.get(this.url, (res) => {
                if (res.statusCode && res.statusCode < 400) {
                    resolve({ success: true, value: undefined });
                }
                else {
                    resolve({
                        success: false,
                        error: new EngineError(`Localhost health check failed: ${res.statusCode}`, ErrorCode.ADAPTER_PREPARATION_FAILED)
                    });
                }
            });
            req.on('error', (err) => {
                resolve({
                    success: false,
                    error: new EngineError(`Localhost not reachable: ${err.message}`, ErrorCode.ADAPTER_PREPARATION_FAILED)
                });
            });
            req.setTimeout(5000, () => {
                req.destroy();
                resolve({
                    success: false,
                    error: new EngineError('Localhost health check timed out', ErrorCode.ADAPTER_PREPARATION_FAILED)
                });
            });
        });
    }
    getUrl() {
        return this.url;
    }
    async cleanup() { }
}
/**
 * Adapter for direct file:// access.
 */
export class FileProtocolAdapter {
    filePath;
    constructor(filePath) {
        this.filePath = filePath;
    }
    validate() {
        if (!fs.existsSync(this.filePath)) {
            return {
                success: false,
                error: new EngineError(`File not found: ${this.filePath}`, ErrorCode.ADAPTER_PREPARATION_FAILED)
            };
        }
        return { success: true, value: undefined };
    }
    async prepare() {
        return { success: true, value: undefined };
    }
    getUrl() {
        return `file://${path.resolve(this.filePath)}`;
    }
    async cleanup() { }
}
//# sourceMappingURL=LocalAdapters.js.map