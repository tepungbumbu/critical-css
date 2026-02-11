import type { InputAdapter } from './RemoteUrlAdapter.js';
import type { Result } from '../types/index.js';
import { EngineError } from '../errors/EngineError.js';
/**
 * Adapter for existing localhost servers.
 * Includes a pre-flight health check.
 */
export declare class LocalhostAdapter implements InputAdapter {
    private url;
    constructor(url: string);
    validate(): Result<void, EngineError>;
    prepare(): Promise<Result<void, EngineError>>;
    getUrl(): string;
    cleanup(): Promise<void>;
}
/**
 * Adapter for direct file:// access.
 */
export declare class FileProtocolAdapter implements InputAdapter {
    private filePath;
    constructor(filePath: string);
    validate(): Result<void, EngineError>;
    prepare(): Promise<Result<void, EngineError>>;
    getUrl(): string;
    cleanup(): Promise<void>;
}
//# sourceMappingURL=LocalAdapters.d.ts.map