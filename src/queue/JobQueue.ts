import { Queue, Worker, Job, QueueEvents } from 'bullmq';
import IORedis from 'ioredis';
import { pino } from 'pino';
import { CriticalCssEngine } from '../engine/CriticalCssEngine.js';
import type { ExtractionOptions } from '../types/index.js';
import { RemoteUrlAdapter } from '../adapters/RemoteUrlAdapter.js';
import { StaticFolderAdapter } from '../adapters/StaticFolderAdapter.js';
import { LocalhostAdapter, FileProtocolAdapter } from '../adapters/LocalAdapters.js';

const logger = pino({ name: 'JobQueue' });

export interface JobData {
  id: string;
  source: string;
  type: 'remote' | 'local' | 'static' | 'file';
  options: ExtractionOptions;
}

/**
 * Manages the BullMQ orchestration layer for distributed CSS extraction.
 */
export class JobQueue {
  public queue: Queue;
  private worker?: Worker;
  public connection: any;

  /**
   * @param redisUrl - Connection string for the backing Redis instance.
   */
  constructor(redisUrl: string = process.env.REDIS_URL || 'redis://127.0.0.1:6379') {
    this.connection = new (IORedis as any)(redisUrl, { maxRetriesPerRequest: null });
    this.queue = new Queue('css-extraction', { connection: this.connection });
  }

  /**
   * Adds a single extraction job to the distributed queue.
   */
  public async addJob(data: JobData): Promise<Job> {
    logger.info({ jobId: data.id, source: data.source }, 'Queueing extraction task');
    return this.queue.add('extract', data, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
      removeOnComplete: {
        count: 100, // Keep last 100 jobs
        age: 3600,  // Keep for 1 hour
      },
      removeOnFail: false, // Keep failed jobs for debugging
    });
  }

  /**
   * Adds a batch of jobs to the queue efficiently.
   */
  public async addBatch(jobs: JobData[]): Promise<void> {
    const jobEntries = jobs.map(j => ({ name: 'extract', data: j }));
    await this.queue.addBulk(jobEntries);
    logger.info({ count: jobs.length }, 'Bulk jobs queued');
  }

  /**
   * Starts a worker instance that leases and processes jobs from Redis.
   */
  public startWorker(): void {
    const engine = new CriticalCssEngine();

    this.worker = new Worker('css-extraction', async (job: Job<JobData>) => {
      logger.info({ jobId: job.data.id, source: job.data.source }, 'Worker leasing job');
      
      let adapter;
      switch (job.data.type) {
        case 'remote': adapter = new RemoteUrlAdapter(job.data.source); break;
        case 'static': adapter = new StaticFolderAdapter(job.data.source); break;
        case 'local': adapter = new LocalhostAdapter(job.data.source); break;
        case 'file': adapter = new FileProtocolAdapter(job.data.source); break;
        default: throw new Error(`Unsupported source type: ${job.data.type}`);
      }

      const valid = adapter.validate();
      if (!valid.success) throw valid.error;

      try {
        const prep = await adapter.prepare();
        if (!prep.success) throw prep.error;

        const broadcastLog = async (message: string, level: 'info' | 'warn' | 'error' = 'info') => {
          const logEntry = { jobId: job.id, message, timestamp: Date.now(), level };
          await job.log(JSON.stringify(logEntry));
          await this.connection.publish(`job-logs:${job.id}`, JSON.stringify(logEntry));
          logger.info(logEntry, 'Job log emitted');
        };

        await broadcastLog(`Starting extraction for ${job.data.source}`);

        const result = await engine.extract(adapter.getUrl(), job.data.options, async (p, s) => {
          await job.updateProgress(p);
          await broadcastLog(s || `Progress: ${p}%`);
        });

        if (!result.success) {
          await broadcastLog(`Extraction failed: ${result.error.message}`, 'error');
          throw result.error;
        }

        await broadcastLog('Extraction completed successfully');
        return result.value;

      } finally {
        await adapter.cleanup();
      }
    }, { connection: this.connection, concurrency: 5 });

    this.worker.on('failed', (job, err) => {
      logger.error({ jobId: job?.id, error: err.message }, 'Job processing failed permanently');
    });

    this.worker.on('progress', (job, progress) => {
      logger.debug({ jobId: job.id, progress }, 'Job progress update');
    });
  }

  /**
   * Gracefully shuts down the queue and worker connections.
   */
  public async shutdown(): Promise<void> {
    if (this.worker) await this.worker.close();
    await this.queue.close();
    this.connection.disconnect();
    logger.info('Queue system offline');
  }
}
