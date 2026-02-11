import type { Page } from 'puppeteer';
import penthouse from 'penthouse';
import { pino } from 'pino';
import { BrowserPool } from './BrowserPool.js';
import { EngineError, ErrorCode } from '../errors/EngineError.js';
import type { ExtractionOptions, ExtractionResult, Result } from '../types/index.js';

const logger = pino({ 
  name: 'CriticalCssEngine',
  transport: { target: 'pino-pretty' }
});

/**
 * Orchestrates the full Critical CSS extraction lifecycle.
 * Now includes CSS discovery since Penthouse requires explicit CSS input.
 */
export class CriticalCssEngine {
  constructor(private pool: BrowserPool = BrowserPool.getInstance()) {}

  public async extract(
    url: string, 
    options: ExtractionOptions, 
    onProgress?: (progress: number, status: string) => void
  ): Promise<Result<ExtractionResult, EngineError>> {
    let page: Page | null = null;
    const start = Date.now();

    try {
      const browser = await this.pool.getBrowser();
      page = await browser.newPage();

      onProgress?.(10, 'Initializing environment');
      const primaryViewport = options.viewports[0]!;
      await page.setViewport({
        width: primaryViewport.width,
        height: primaryViewport.height,
        isMobile: !!primaryViewport.mobile
      });

      // Step 1: Navigation
      logger.info({ url }, 'Navigating to target source');
      onProgress?.(20, 'Navigating to source');
      await page.goto(url, {
        waitUntil: 'networkidle0',
        timeout: options.timeout || 30000
      });

      // Step 2: CSS Discovery
      logger.info('Discovering stylesheets on page');
      onProgress?.(40, 'Discovering styles');
      
      const allCss = await page.evaluate(async () => {
        const cssParts: string[] = [];
        
        // 1. Get all style tags
        const styles = Array.from(document.querySelectorAll('style'));
        styles.forEach(s => cssParts.push(s.innerHTML));
        
        // 2. Get all external links and try to fetch them
        const links = Array.from(document.querySelectorAll('link[rel="stylesheet"]')) as HTMLLinkElement[];
        for (const link of links) {
          try {
            const response = await fetch(link.href);
            if (response.ok) {
              const text = await response.text();
              cssParts.push(text);
            }
          } catch (e) {
            console.warn(`Failed to fetch stylesheet: ${link.href}`, e);
          }
        }
        
        return cssParts.join('\n');
      });

      if (!allCss || allCss.trim().length === 0) {
        throw new Error('No CSS found on page to extract from');
      }

      logger.info({ cssLength: allCss.length }, 'Aggregated total page CSS');

      // Step 3: Stabilization
      onProgress?.(60, 'Stabilizing render');
      await this.stabilize(page);

      // Step 4: Extraction via Penthouse
      logger.info('Executing Penthouse extraction');
      onProgress?.(80, 'Extracting critical styles');
      
      const css = await penthouse({
        url,
        cssString: allCss,
        width: primaryViewport.width,
        height: primaryViewport.height,
        forceInclude: options.forceInclude || [],
        timeout: options.timeout || 30000,
        puppeteer: {
          getBrowser: () => this.pool.getBrowser(),
        },
      });

      const stats = {
        originalSize: Buffer.byteLength(allCss, 'utf8'),
        criticalSize: Buffer.byteLength(css, 'utf8'),
        duration: Date.now() - start
      };

      onProgress?.(100, 'Extraction complete');
      return { success: true, value: { css, stats } };

    } catch (err) {
      logger.error({ err, url }, 'Internal engine extraction failure');
      return { success: false, error: EngineError.fromError(err) };
    } finally {
      if (page) {
        await page.close().catch(e => logger.warn('Failed to close page'));
      }
      await this.pool.release();
    }
  }

  private async stabilize(page: Page): Promise<void> {
    try {
      await page.evaluateHandle(() => (document as any).fonts.ready);
      await page.evaluate(async () => {
        return new Promise<void>((resolve) => {
          let lastHeight = document.documentElement.scrollHeight;
          let stableCount = 0;
          const checkLayout = () => {
            const currentHeight = document.documentElement.scrollHeight;
            if (currentHeight === lastHeight) stableCount++;
            else { stableCount = 0; lastHeight = currentHeight; }
            if (stableCount >= 5) resolve();
            else setTimeout(checkLayout, 20);
          };
          checkLayout();
        });
      });
    } catch (e) {
      logger.warn('Render stabilization timed out or failed, proceeding anyway');
    }
  }
}
