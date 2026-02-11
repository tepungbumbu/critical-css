import { Command } from 'commander';
import { pino } from 'pino';
import fs from 'fs';
import path from 'path';
import { CriticalCssEngine } from '../engine/CriticalCssEngine.js';
import { RemoteUrlAdapter } from '../adapters/RemoteUrlAdapter.js';
import { JobQueue } from '../queue/JobQueue.js';
import type { JobData } from '../queue/JobQueue.js';
import type { ExtractionOptions } from '../types/index.js';
import { startMemoryMonitoring } from '../utils/monitor.js';

const logger = pino({ 
  name: 'CLI',
  level: process.env.LOG_LEVEL || 'info', 
  transport: { target: 'pino-pretty' } 
});

const program = new Command();

/**
 * Loads configuration from .criticalcssrc.json if present.
 */
function loadConfig() {
  const configPath = path.join(process.cwd(), '.criticalcssrc.json');
  if (fs.existsSync(configPath)) {
    try {
      return JSON.parse(fs.readFileSync(configPath, 'utf8'));
    } catch (e) {
      logger.error('Failed to parse .criticalcssrc.json');
      return {};
    }
  }
  return {};
}

const config = loadConfig();

program
  .name('critical-css-engine')
  .description('Enterprise SEO CSS Extraction Platform')
  .version('1.0.0');

/**
 * Direct extraction command.
 */
program.command('extract')
  .description('Extract critical CSS from a single source')
  .argument('<source>', 'URL or path to static folder')
  .option('-t, --type <type>', 'Source type (remote, static, local, file)', 'remote')
  .option('-v, --viewport <viewport>', 'Viewport size (e.g. 1920x1080)', '375x812')
  .action(async (source, options) => {
    const [width, height] = options.viewport.split('x').map(Number);
    const engine = new CriticalCssEngine();
    
    // Default options merged with CLI and config
    const extractionOptions: ExtractionOptions = {
      viewports: [{ width, height, mobile: width < 600 }],
      timeout: config.timeout || 30000,
      ...config.extraction
    };

    logger.info({ source, type: options.type }, 'Starting direct extraction');
    const result = await engine.extract(source, extractionOptions);

    if (result.success) {
      console.log(result.value.css);
      process.exit(0);
    } else {
      logger.error({ error: result.error.message }, 'Extraction failed');
      process.exit(1);
    }
  });

/**
 * Batch processing command via Queue.
 */
program.command('batch')
  .description('Add a batch of files/URLs to the extraction queue')
  .argument('<filePath>', 'JSON file containing list of sources')
  .action(async (filePath) => {
    const fullPath = path.resolve(filePath);
    if (!fs.existsSync(fullPath)) {
      logger.error('Batch file not found');
      process.exit(1);
    }

    const sources: any[] = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    const queue = new JobQueue(process.env.REDIS_URL || config.redis);
    
    const jobs: JobData[] = sources.map((s, idx) => ({
      id: `batch-${Date.now()}-${idx}`,
      source: s.source,
      type: s.type || 'remote',
      options: { ...config.extraction, ...s.options }
    }));

    await queue.addBatch(jobs);
    logger.info({ count: jobs.length }, 'Batch jobs queued');
    process.exit(0);
  });

/**
 * Worker node entry point.
 */
program.command('worker')
  .description('Start a queue worker instance')
  .option('-r, --redis <url>', 'Redis connection URL', process.env.REDIS_URL || config.redis || 'redis://127.0.0.1:6379')
  .action((options) => {
    startMemoryMonitoring(config.memoryThreshold || 1024);
    const queue = new JobQueue(options.redis);
    logger.info('Worker node online, waiting for jobs...');
    queue.startWorker();

    const shutdown = async () => {
      logger.info('Graceful shutdown initiated (SIGTERM/SIGINT)');
      await queue.shutdown();
      process.exit(0);
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  });

program.parse();
