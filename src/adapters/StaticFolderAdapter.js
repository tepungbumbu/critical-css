import express from 'express';
import sirv from 'sirv';
import { Server } from 'http';
import path from 'path';
import fs from 'fs';
import { EngineError, ErrorCode } from '../errors/EngineError.js';
import { pino } from 'pino';
const logger = pino({ name: 'StaticFolderAdapter' });
export class StaticFolderAdapter {
    folderPath;
    entryPoint;
    server = null;
    port = 0;
    constructor(folderPath, entryPoint = 'index.html') {
        this.folderPath = folderPath;
        this.entryPoint = entryPoint;
    }
    validate() {
        if (!fs.existsSync(this.folderPath) || !fs.statSync(this.folderPath).isDirectory()) {
            return {
                success: false,
                error: new EngineError(`Directory not found: ${this.folderPath}`, ErrorCode.ADAPTER_PREPARATION_FAILED)
            };
        }
        return { success: true, value: undefined };
    }
    async prepare() {
        return new Promise((resolve) => {
            try {
                const app = express();
                app.use(sirv(this.folderPath, { dev: true, dotfiles: true }));
                this.server = app.listen(0, () => {
                    const address = this.server?.address();
                    if (address && typeof address !== 'string') {
                        this.port = address.port;
                        logger.info({ port: this.port }, 'Temporary static server started');
                        resolve({ success: true, value: undefined });
                    }
                    else {
                        resolve({
                            success: false,
                            error: new EngineError('Failed to get server address', ErrorCode.ADAPTER_PREPARATION_FAILED)
                        });
                    }
                });
                this.server.on('error', (err) => {
                    resolve({
                        success: false,
                        error: new EngineError(`Server error: ${err.message}`, ErrorCode.ADAPTER_PREPARATION_FAILED)
                    });
                });
            }
            catch (err) {
                resolve({
                    success: false,
                    error: new EngineError('Failed to start temporary server', ErrorCode.ADAPTER_PREPARATION_FAILED)
                });
            }
        });
    }
    getUrl() {
        return `http://localhost:${this.port}/${this.entryPoint}`;
    }
    async cleanup() {
        if (this.server) {
            return new Promise((resolve) => {
                this.server.close(() => {
                    logger.info('Temporary static server closed');
                    this.server = null;
                    resolve();
                });
            });
        }
    }
}
//# sourceMappingURL=StaticFolderAdapter.js.map