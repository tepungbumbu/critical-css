import penthouse from 'penthouse';
import { pino } from 'pino';
import { BrowserPool } from './BrowserPool.js';
import { EngineError, ErrorCode } from '../errors/EngineError.js';
const logger = pino({ name: 'CriticalCssEngine' });
/**
 * Orchestrates the full Critical CSS extraction lifecycle:
 * Lifecycle: Launch -> Navigate -> Stabilize -> Extract -> Teardown
 */
export class CriticalCssEngine {
    pool;
    /**
     * @param pool - BrowserPool instance for resource management.
     */
    constructor(pool = BrowserPool.getInstance()) {
        this.pool = pool;
    }
    /**
     * Extracts critical CSS from a target URL with specified options.
     *
     * @param url - The target endpoint (public or localhost).
     * @param options - Viewport and extraction constraints.
     * @returns A Result containing the extracted CSS or an EngineError.
     */
    async extract(url, options) {
        let page = null;
        const start = Date.now();
        try {
            const browser = await this.pool.getBrowser();
            page = await browser.newPage();
            // Configure initial environment
            const primaryViewport = options.viewports[0];
            await page.setViewport({
                width: primaryViewport.width,
                height: primaryViewport.height,
                isMobile: !!primaryViewport.mobile
            });
            if (options.customHeaders) {
                await page.setExtraHTTPHeaders(options.customHeaders);
            }
            if (options.userAgent) {
                await page.setUserAgent(options.userAgent);
            }
            // Step 1: Navigation
            logger.info({ url }, 'Navigating to target source');
            await page.goto(url, {
                waitUntil: 'networkidle0',
                timeout: options.timeout || 30000
            });
            // Step 2: Stabilization
            const stabilizationResult = await this.stabilize(page);
            if (!stabilizationResult.success) {
                return stabilizationResult;
            }
            // Step 3: Extraction via Penthouse
            // Utilizing existing page state for deterministic output
            logger.info('Executing Penthouse extraction logic');
            const css = await penthouse({
                url,
                page,
                width: primaryViewport.width,
                height: primaryViewport.height,
                forceInclude: options.forceInclude || [],
                timeout: options.timeout || 30000,
            });
            const stats = {
                originalSize: 0,
                criticalSize: Buffer.byteLength(css, 'utf8'),
                duration: Date.now() - start
            };
            return { success: true, value: { css, stats } };
        }
        catch (err) {
            logger.error({ err, url }, 'Internal engine extraction failure');
            return { success: false, error: EngineError.fromError(err) };
        }
        finally {
            if (page) {
                await page.close().catch(e => logger.warn('Failed to close page'));
            }
            await this.pool.release();
        }
    }
    /**
     * Detects visual and layout stability before starting extraction.
     * Monitors for pending font loads and layout shifts.
     *
     * @param page - Puppeteer page instance.
     * @returns Success result when page is settled, or error.
     */
    async stabilize(page) {
        try {
            logger.debug('Detecting render stability');
            // Ensure all webfonts are rendered to avoid FOUT
            await page.evaluateHandle(() => document.fonts.ready);
            // Deterministic layout settling check
            await page.evaluate(async () => {
                return new Promise((resolve) => {
                    let lastHeight = document.documentElement.scrollHeight;
                    let stableCount = 0;
                    const checkLayout = () => {
                        const currentHeight = document.documentElement.scrollHeight;
                        if (currentHeight === lastHeight) {
                            stableCount++;
                        }
                        else {
                            stableCount = 0;
                            lastHeight = currentHeight;
                        }
                        if (stableCount >= 5) { // ~100ms stability
                            resolve();
                        }
                        else {
                            setTimeout(checkLayout, 20);
                        }
                    };
                    checkLayout();
                });
            });
            return { success: true, value: undefined };
        }
        catch (err) {
            return {
                success: false,
                error: new EngineError('Render settlement failed', ErrorCode.RENDER_STABILIZATION_FAILED, true)
            };
        }
    }
}
//# sourceMappingURL=CriticalCssEngine.js.map