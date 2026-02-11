import { Job } from 'bullmq';
import type { ExtractionOptions } from '../types/index.js';
export interface JobData {
    id: string;
    source: string;
    type: 'remote' | 'local' | 'static' | 'file';
    options: ExtractionOptions;
}
/**
 * Manages the BullMQ orchestration layer for distributed CSS extraction.
 */
export declare class JobQueue {
    private queue;
    private worker?;
    private connection;
    /**
     * @param redisUrl - Connection string for the backing Redis instance.
     */
    constructor(redisUrl?: string);
    /**
     * Adds a single extraction job to the distributed queue.
     */
    addJob(data: JobData): Promise<Job>;
    /**
     * Adds a batch of jobs to the queue efficiently.
     */
    addBatch(jobs: JobData[]): Promise<void>;
    /**
     * Starts a worker instance that leases and processes jobs from Redis.
     */
    startWorker(): void;
    /**
     * Gracefully shuts down the queue and worker connections.
     */
    shutdown(): Promise<void>;
}
//# sourceMappingURL=JobQueue.d.ts.map