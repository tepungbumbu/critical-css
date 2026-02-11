import { Browser } from 'puppeteer';
/**
 * Configuration for the browser instance pool.
 */
export interface PoolConfig {
    /** Maximum number of concurrent browser pages/jobs across the pool */
    maxConcurrency: number;
    /** Number of requests a browser instance handles before being recycled to prevent memory leaks */
    maxRequestsPerInstance: number;
    /** Raw Puppeteer launch options */
    launchOptions?: any;
}
/**
 * Manages a pool of Puppeteer browser instances with memory-safe lifecycle management.
 * Implements a singleton pattern to ensure centralized resource control.
 */
export declare class BrowserPool {
    private config;
    private static instance;
    private browser;
    private requestCount;
    private activeJobs;
    /**
     * Private constructor for singleton pattern.
     * @param config - Pool configuration settings.
     */
    private constructor();
    /**
     * Retrieves or initializes the singleton instance of the BrowserPool.
     * @param config - Initial configuration if the instance doesn't exist.
     * @returns The BrowserPool instance.
     */
    static getInstance(config?: PoolConfig): BrowserPool;
    /**
     * Launches a new browser instance with security-hardened arguments.
     * @returns A promise that resolves to the Puppeteer Browser instance.
     * @throws {EngineError} If the browser fails to launch.
     */
    private launch;
    /**
     * Obtains a browser instance while respecting concurrency limits and recycle thresholds.
     * @returns A promise that resolves to the Browser instance.
     * @throws {EngineError} If limits are exceeded or launch fails.
     */
    getBrowser(): Promise<Browser>;
    /**
     * Releases a slot in the active jobs counter. Should be called after job completion.
     */
    release(): Promise<void>;
    /**
     * Closes the active browser instance and cleans up resources.
     */
    close(): Promise<void>;
}
//# sourceMappingURL=BrowserPool.d.ts.map