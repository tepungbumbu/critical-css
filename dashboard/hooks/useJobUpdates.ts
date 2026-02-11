import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import type { Job, JobLog } from '../types/index';

const SOCKET_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://127.0.0.1:3001';

export function useJobUpdates(jobId?: string) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [logs, setLogs] = useState<JobLog[]>([]);

  useEffect(() => {
    const s = io(SOCKET_URL);
    setSocket(s);

    if (jobId) {
      s.emit('join-job', jobId);
    }

    s.on('job-update', (updatedJob: Job) => {
      if (!jobId || updatedJob.id === jobId) {
        setJob(updatedJob);
      }
    });

    s.on('job-log', (log: JobLog) => {
      if (!jobId || log.jobId === jobId) {
        setLogs((prev) => [...prev, log]);
      }
    });

    return () => {
      s.disconnect();
    };
  }, [jobId]);

  return { socket, job, logs };
}
