import { EngineError } from '../errors/EngineError.js';
import type { Result } from '../types/index.js';
import type { InputAdapter } from './RemoteUrlAdapter.js';
export declare class StaticFolderAdapter implements InputAdapter {
    private folderPath;
    private entryPoint;
    private server;
    private port;
    constructor(folderPath: string, entryPoint?: string);
    validate(): Result<void, EngineError>;
    prepare(): Promise<Result<void, EngineError>>;
    getUrl(): string;
    cleanup(): Promise<void>;
}
//# sourceMappingURL=StaticFolderAdapter.d.ts.map