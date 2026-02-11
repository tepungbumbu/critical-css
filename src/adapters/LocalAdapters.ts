import type { InputAdapter } from './RemoteUrlAdapter.js';
import type { Result } from '../types/index.js';
import { EngineError, ErrorCode } from '../errors/EngineError.js';
import http from 'http';
import fs from 'fs';
import path from 'path';

/**
 * Adapter for existing localhost servers.
 * Includes a pre-flight health check.
 */
export class LocalhostAdapter implements InputAdapter {
  constructor(private url: string) {}

  validate(): Result<void, EngineError> {
    if (!this.url.includes('localhost') && !this.url.includes('127.0.0.1')) {
      return { 
        success: false, 
        error: new EngineError('LocalhostAdapter requires a localhost URL', ErrorCode.ADAPTER_PREPARATION_FAILED) 
      };
    }
    return { success: true, value: undefined };
  }

  async prepare(): Promise<Result<void, EngineError>> {
    return new Promise((resolve) => {
      const req = http.get(this.url, (res) => {
        if (res.statusCode && res.statusCode < 400) {
          resolve({ success: true, value: undefined });
        } else {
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

  getUrl(): string {
    return this.url;
  }

  async cleanup(): Promise<void> {}
}

/**
 * Adapter for direct file:// access.
 */
export class FileProtocolAdapter implements InputAdapter {
  constructor(private filePath: string) {}

  validate(): Result<void, EngineError> {
    if (!fs.existsSync(this.filePath)) {
      return { 
        success: false, 
        error: new EngineError(`File not found: ${this.filePath}`, ErrorCode.ADAPTER_PREPARATION_FAILED) 
      };
    }
    return { success: true, value: undefined };
  }

  async prepare(): Promise<Result<void, EngineError>> {
    return { success: true, value: undefined };
  }

  getUrl(): string {
    return `file://${path.resolve(this.filePath)}`;
  }

  async cleanup(): Promise<void> {}
}
