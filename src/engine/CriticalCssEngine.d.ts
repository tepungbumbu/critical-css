import { BrowserPool } from './BrowserPool.js';
import { EngineError } from '../errors/EngineError.js';
import type { ExtractionOptions, ExtractionResult, Result } from '../types/index.js';
/**
 * Orchestrates the full Critical CSS extraction lifecycle:
 * Lifecycle: Launch -> Navigate -> Stabilize -> Extract -> Teardown
 */
export declare class CriticalCssEngine {
    private pool;
    /**
     * @param pool - BrowserPool instance for resource management.
     */
    constructor(pool?: BrowserPool);
    /**
     * Extracts critical CSS from a target URL with specified options.
     *
     * @param url - The target endpoint (public or localhost).
     * @param options - Viewport and extraction constraints.
     * @returns A Result containing the extracted CSS or an EngineError.
     */
    extract(url: string, options: ExtractionOptions): Promise<Result<ExtractionResult, EngineError>>;
    /**
     * Detects visual and layout stability before starting extraction.
     * Monitors for pending font loads and layout shifts.
     *
     * @param page - Puppeteer page instance.
     * @returns Success result when page is settled, or error.
     */
    private stabilize;
}
//# sourceMappingURL=CriticalCssEngine.d.ts.map