import puppeteer, { Browser } from 'puppeteer';
import { pino } from 'pino';
import { EngineError, ErrorCode } from '../errors/EngineError.js';

const logger = pino({ name: 'BrowserPool' });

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
export class BrowserPool {
  private static instance: BrowserPool;
  private browser: Browser | null = null;
  private requestCount = 0;
  private activeJobs = 0;

  /**
   * Private constructor for singleton pattern.
   * @param config - Pool configuration settings.
   */
  private constructor(private config: PoolConfig) {}

  /**
   * Retrieves or initializes the singleton instance of the BrowserPool.
   * @param config - Initial configuration if the instance doesn't exist.
   * @returns The BrowserPool instance.
   */
  public static getInstance(config: PoolConfig = { maxConcurrency: 5, maxRequestsPerInstance: 50 }): BrowserPool {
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
  private async launch(): Promise<Browser> {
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
          ... (this.config.launchOptions?.args || [])
        ],
        ...this.config.launchOptions
      });
      return browser;
    } catch (err) {
      logger.error({ err }, 'Puppeteer launch failure');
      throw new EngineError('Failed to launch browser', ErrorCode.BROWSER_LAUNCH_FAILED, true);
    }
  }

  /**
   * Obtains a browser instance while respecting concurrency limits and recycle thresholds.
   * @returns A promise that resolves to the Browser instance.
   * @throws {EngineError} If limits are exceeded or launch fails.
   */
  public async getBrowser(): Promise<Browser> {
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
  public async release(): Promise<void> {
    this.activeJobs = Math.max(0, this.activeJobs - 1);
  }

  /**
   * Closes the active browser instance and cleans up resources.
   */
  public async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}
