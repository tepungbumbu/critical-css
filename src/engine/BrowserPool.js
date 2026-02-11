import puppeteer, { Browser } from 'puppeteer';
import { pino } from 'pino';
import { EngineError, ErrorCode } from '../errors/EngineError.js';
const logger = pino({ name: 'BrowserPool' });
/**
 * Manages a pool of Puppeteer browser instances with memory-safe lifecycle management.
 * Implements a singleton pattern to ensure centralized resource control.
 */
export class BrowserPool {
    config;
    static instance;
    browser = null;
    requestCount = 0;
    activeJobs = 0;
    /**
     * Private constructor for singleton pattern.
     * @param config - Pool configuration settings.
     */
    constructor(config) {
        this.config = config;
    }
    /**
     * Retrieves or initializes the singleton instance of the BrowserPool.
     * @param config - Initial configuration if the instance doesn't exist.
     * @returns The BrowserPool instance.
     */
    static getInstance(config = { maxConcurrency: 5, maxRequestsPerInstance: 50 }) {
        if (!BrowserPool.instance) {
            BrowserPool.instance = new BrowserPool(config);
        }
        return BrowserPool.instance;
    }
    /**
     * Launches a new browser instance with security-hardened arguments.
     * @returns A promise that resolves to the Puppeteer Browser instance.
     * @throws {EngineError} If the browser fails to launch.
     */
    async launch() {
        try {
            logger.info('Launching new browser instance');
            const browser = await puppeteer.launch({
                headless: 'new',
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-gpu',
                    '--disable-extensions',
                    ...(this.config.launchOptions?.args || [])
                ],
                ...this.config.launchOptions
            });
            return browser;
        }
        catch (err) {
            logger.error({ err }, 'Puppeteer launch failure');
            throw new EngineError('Failed to launch browser', ErrorCode.BROWSER_LAUNCH_FAILED, true);
        }
    }
    /**
     * Obtains a browser instance while respecting concurrency limits and recycle thresholds.
     * @returns A promise that resolves to the Browser instance.
     * @throws {EngineError} If limits are exceeded or launch fails.
     */
    async getBrowser() {
        if (this.activeJobs >= this.config.maxConcurrency) {
            logger.warn('Concurrency threshold reached');
            throw new EngineError('Max concurrency reached', ErrorCode.MEMORY_LIMIT_EXCEEDED, true);
        }
        if (!this.browser || this.requestCount >= this.config.maxRequestsPerInstance) {
            if (this.browser) {
                logger.info({ requestCount: this.requestCount }, 'Recycling browser instance');
                await this.close();
            }
            this.browser = await this.launch();
            this.requestCount = 0;
        }
        this.activeJobs++;
        this.requestCount++;
        return this.browser;
    }
    /**
     * Releases a slot in the active jobs counter. Should be called after job completion.
     */
    async release() {
        this.activeJobs = Math.max(0, this.activeJobs - 1);
    }
    /**
     * Closes the active browser instance and cleans up resources.
     */
    async close() {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
        }
    }
}
//# sourceMappingURL=BrowserPool.js.map