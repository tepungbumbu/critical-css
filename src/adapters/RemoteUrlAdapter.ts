import { EngineError, ErrorCode } from '../errors/EngineError.js';
import type { Result } from '../types/index.js';

export interface InputAdapter {
  validate(): Result<void, EngineError>;
  prepare(): Promise<Result<void, EngineError>>;
  getUrl(): string;
  cleanup(): Promise<void>;
}

export class RemoteUrlAdapter implements InputAdapter {
  constructor(private rawUrl: string) {}

  validate(): Result<void, EngineError> {
    try {
      new URL(this.rawUrl);
      return { success: true, value: undefined };
    } catch (err) {
      return { 
        success: false, 
        error: new EngineError(`Invalid URL: ${this.rawUrl}`, ErrorCode.ADAPTER_PREPARATION_FAILED) 
      };
    }
  }

  async prepare(): Promise<Result<void, EngineError>> {
    // Standard URLs don't need special preparation
    return { success: true, value: undefined };
  }

  getUrl(): string {
    return this.rawUrl;
  }

  async cleanup(): Promise<void> {
    // No cleanup needed for remote URLs
  }
}
