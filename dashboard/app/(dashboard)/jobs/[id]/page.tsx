"use client";

import React from 'react';
import { useParams } from 'next/navigation';
import JobRunner from '@/components/JobRunner';

export default function JobTrackingPage() {
  const params = useParams();
  const jobId = params.id as string;

  if (!jobId) return null;

  return (
    <div className="space-y-6">
      <div className="px-8 pt-8">
        <h1 className="text-2xl font-bold tracking-tight">Job Tracking</h1>
        <p className="text-slate-500">Monitor live extraction progress and engine logs.</p>
      </div>
      
      <JobRunner jobId={jobId} />
    </div>
  );
}
