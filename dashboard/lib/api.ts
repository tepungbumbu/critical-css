import type { Job, ExtractionOptions } from '../types/index';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3001/v1';

export async function createJob(source: string, type: string, options: ExtractionOptions): Promise<Job> {
  const response = await fetch(`${API_BASE}/jobs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source, type, options }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create job');
  }

  return response.json();
}

export async function getJobs(): Promise<Job[]> {
  const response = await fetch(`${API_BASE}/jobs`);
  if (!response.ok) throw new Error('Failed to fetch jobs');
  return response.json();
}

export async function getJob(id: string): Promise<Job> {
  const response = await fetch(`${API_BASE}/jobs/${id}`);
  if (!response.ok) throw new Error('Failed to fetch job details');
  return response.json();
}
