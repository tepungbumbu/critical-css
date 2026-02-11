"use client";

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Activity, Terminal, AlertCircle, CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { useJobUpdates } from '../hooks/useJobUpdates';
import { Card, Button, cn } from './ui/index';

interface JobRunnerProps {
  jobId: string;
}

export default function JobRunner({ jobId }: JobRunnerProps) {
  const [mounted, setMounted] = React.useState(false);
  const { job, logs } = useJobUpdates(jobId);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  if (!mounted) return null;

  if (!job) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-4">
        <Loader2 className="w-10 h-10 text-enterprise-600 animate-spin" />
        <p className="text-slate-500 font-medium tracking-tight">Syncing with orchestration engine...</p>
      </div>
    );
  }

  const steps = [
    { label: 'Initializing', status: 'completed' },
    { label: 'Preparing Environment', status: job.status === 'preparing' ? 'current' : job.status === 'pending' ? 'pending' : 'completed' },
    { label: 'Navigating & Stabilizing', status: job.status === 'extracting' ? 'current' : ['pending', 'preparing'].includes(job.status) ? 'pending' : 'completed' },
    { label: 'Extracting CSS', status: job.status === 'processing' ? 'current' : ['pending', 'preparing', 'extracting'].includes(job.status) ? 'pending' : 'completed' },
    { label: 'Finalizing', status: job.status === 'completed' ? 'completed' : 'pending' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-8">
      <div className="lg:col-span-2 space-y-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold flex items-center">
                <Activity className="w-5 h-5 mr-2 text-enterprise-600" />
                Live Extraction: {jobId.slice(0, 8)}
              </h2>
              <p className="text-xs text-slate-500 mt-1 font-mono uppercase tracking-widest">{job.type} // {job.source}</p>
            </div>
            <div className={cn(
                "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide",
                job.status === 'completed' ? "bg-green-100 text-green-700" : "bg-enterprise-100 text-enterprise-700 animate-pulse"
            )}>
              {job.status}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between text-sm font-medium">
              <span>Overall Progress</span>
              <span>{job.progress}%</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-enterprise-600"
                initial={{ width: 0 }}
                animate={{ width: `${job.progress}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-5 gap-4 mt-12">
            {steps.map((s, i) => (
              <div key={i} className="flex flex-col items-center space-y-2">
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
                  s.status === 'completed' ? "bg-green-100 text-green-600" : 
                  s.status === 'current' ? "bg-enterprise-600 text-white animate-pulse" : "bg-slate-100 text-slate-300"
                )}>
                  {s.status === 'completed' ? <CheckCircle2 className="w-5 h-5" /> : <span>{i + 1}</span>}
                </div>
                <span className="text-[10px] uppercase font-bold text-center leading-tight truncate w-full">{s.label}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="bg-slate-900 border-slate-800 flex flex-col h-[400px]">
          <div className="p-3 border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 flex items-center">
              <Terminal className="w-4 h-4 mr-2" /> ENGINE LOGS
            </span>
            <div className="flex gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <div className="w-2 h-2 rounded-full bg-yellow-500" />
              <div className="w-2 h-2 rounded-full bg-green-500" />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 font-mono text-[11px] leading-relaxed scrollbar-thin scrollbar-thumb-slate-700">
            {logs.map((log, i) => (
              <div key={i} className="flex gap-4 mb-1 border-l-2 border-transparent hover:bg-white/5 transition-colors pl-2">
                <span className="text-slate-600 whitespace-nowrap">[{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]</span>
                <span className={cn(
                  "font-bold w-12",
                  log.level === 'error' ? "text-red-400" : log.level === 'warn' ? "text-yellow-400" : "text-enterprise-400"
                )}>{log.level.toUpperCase()}</span>
                <span className="text-slate-300">{log.message}</span>
              </div>
            ))}
            <div ref={logEndRef} />
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="p-6">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4">Job Controls</h3>
          <div className="space-y-3">
            <Button variant="secondary" className="w-full justify-start text-xs" disabled={job.status === 'completed'}>
              <XCircle className="w-4 h-4 mr-2" /> Abort Process
            </Button>
            {job.status === 'completed' && (
                <Button 
                  variant="primary" 
                  className="w-full justify-start text-xs"
                  onClick={() => window.location.assign(`http://127.0.0.1:3001/v1/jobs/${jobId}/download`)}
                >
                    <CheckCircle2 className="w-4 h-4 mr-2" /> Download Artifacts
                </Button>
            )}
          </div>
        </Card>

        {job.error && (
          <Card className="p-4 border-red-200 bg-red-50">
            <div className="flex items-start text-red-700">
              <AlertCircle className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-bold">Extraction Fault</p>
                <p className="text-xs mt-1 leading-relaxed opacity-90">{job.error}</p>
                <Button variant="secondary" className="mt-4 h-8 px-3 text-[10px] bg-white border-red-200 text-red-700 hover:bg-red-50">Retry with Settings</Button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
