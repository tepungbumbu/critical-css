import { EngineError } from '../errors/EngineError.js';
import type { Result } from '../types/index.js';
export interface InputAdapter {
    validate(): Result<void, EngineError>;
    prepare(): Promise<Result<void, EngineError>>;
    getUrl(): string;
    cleanup(): Promise<void>;
}
export declare class RemoteUrlAdapter implements InputAdapter {
    private rawUrl;
    constructor(rawUrl: string);
    validate(): Result<void, EngineError>;
    prepare(): Promise<Result<void, EngineError>>;
    getUrl(): string;
    cleanup(): Promise<void>;
}
//# sourceMappingURL=RemoteUrlAdapter.d.ts.map