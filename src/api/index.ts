import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { pino } from 'pino';
import { QueueEvents } from 'bullmq';
import IORedis from 'ioredis';
import { JobQueue } from '../queue/JobQueue.js';
import type { JobData } from '../queue/JobQueue.js';

const logger = pino({ 
  name: 'API-Server',
  transport: { target: 'pino-pretty' } 
});

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3001;
const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
const queueManager = new JobQueue(redisUrl);

// Log broadcasting via Redis Pub/Sub
const subscriber = new (IORedis as any)(redisUrl, { maxRetriesPerRequest: null });
subscriber.psubscribe('job-logs:*');
subscriber.on('pmessage', (pattern: string, channel: string, message: string) => {
  const jobId = channel.split(':')[1];
  try {
    const log = JSON.parse(message);
    io.to(`job:${jobId}`).emit('job-log', log);
  } catch (e) {
    logger.warn({ message, error: e }, 'Failed to parse log message');
  }
});

// Listen for queue events
const queueEvents = new QueueEvents('css-extraction', { connection: queueManager.connection });

app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  logger.info({ method: req.method, url: req.url }, 'Incoming request');
  next();
});

// Socket.io room management
io.on('connection', (socket) => {
  logger.info({ socketId: socket.id }, 'Dashboard client connected');
  
  socket.on('join-job', (jobId) => {
    logger.info({ socketId: socket.id, jobId }, 'Client joining job room');
    socket.join(`job:${jobId}`);
  });
});

// Broadcast progress updates
queueEvents.on('progress', ({ jobId, data: progress }) => {
  logger.debug({ jobId, progress }, 'Broadcasting job progress');
  io.to(`job:${jobId}`).emit('job-update', { id: jobId, progress, status: 'processing' });
});

queueEvents.on('completed', ({ jobId }) => {
  logger.info({ jobId }, 'Job completed, broadcasting final state');
  io.to(`job:${jobId}`).emit('job-update', { id: jobId, progress: 100, status: 'completed' });
});

queueEvents.on('failed', ({ jobId, failedReason }) => {
  logger.error({ jobId, failedReason }, 'Job failed, broadcasting error');
  io.to(`job:${jobId}`).emit('job-update', { id: jobId, status: 'failed', error: failedReason });
});

/**
 * Endpoint to create a new extraction job
 */
app.post('/v1/jobs', async (req, res) => {
  try {
    const { source, type, options } = req.body;
    
    if (!source || !type) {
      return res.status(400).json({ message: 'Source and type are required' });
    }

    const jobId = `job-${Date.now()}`;
    const jobData: JobData = {
      id: jobId,
      source,
      type,
      options
    };

    const job = await queueManager.addJob(jobData);
    
    logger.info({ jobId: job.id, source }, 'Job created successfully');
    res.status(201).json({ 
      id: job.id, 
      status: 'queued',
      source,
      type
    });

  } catch (error: any) {
    logger.error({ error: error.message }, 'Failed to create job');
    res.status(500).json({ message: error.message });
  }
});

/**
 * Get all active jobs (minimal implementation)
 */
app.get('/v1/jobs', async (req, res) => {
  try {
    const jobs = await queueManager.queue.getJobs(['active', 'waiting', 'completed', 'failed']);
    res.json(jobs.map(j => ({
      id: j.id,
      status: j.finishedOn ? (j.failedReason ? 'failed' : 'completed') : 'processing',
      progress: j.progress,
      source: j.data.source
    })));
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * Get specific job status
 */
app.get('/v1/jobs/:id', async (req, res) => {
  try {
    const job = await queueManager.queue.getJob(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json({ 
      id: job.id, 
      status: job.finishedOn ? (job.failedReason ? 'failed' : 'completed') : 'processing',
      progress: job.progress || 0,
      source: job.data.source,
      type: job.data.type,
      error: job.failedReason
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * Download extracted CSS artifact
 */
app.get('/v1/jobs/:id/download', async (req, res) => {
  try {
    const job = await queueManager.queue.getJob(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (!job.finishedOn || !job.returnvalue) {
      return res.status(400).json({ message: 'Job has not completed yet' });
    }

    const { css } = job.returnvalue;
    
    let domain = 'critical';
    try {
      const url = new URL(job.data.source);
      domain = url.hostname.replace(/^www\./, '').replace(/\./g, '-');
    } catch (e) {
      // Fallback for non-URL sources (like local paths)
      domain = job.data.source.split(/[\\/]/).pop()?.replace(/\./g, '-') || 'artifact';
    }
    
    const filename = `${domain}-${job.id}.css`;

    res.setHeader('Content-Type', 'text/css');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(css);

  } catch (error: any) {
    logger.error({ error: error.message }, 'Failed to serve download');
    res.status(500).json({ message: error.message });
  }
});

httpServer.listen(Number(PORT), '0.0.0.0', () => {
  logger.info(`✨ API Server running on http://0.0.0.0:${PORT}`);
});
