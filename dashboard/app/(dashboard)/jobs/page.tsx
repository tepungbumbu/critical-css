"use client";

import React from 'react';
import { 
  Search, 
  Filter, 
  MoreVertical, 
  ArrowUpRight, 
  RotateCcw, 
  Trash2, 
  FileDown,
  ExternalLink
} from 'lucide-react';
import { Card, Button, Input, cn } from '@/components/ui/index';

// Mock data for initial UI
const MOCK_JOBS = [
  { id: 'job_4h1f2k', source: 'https://example.com', status: 'completed', type: 'remote', routes: 12, created: '2 mins ago', duration: '14s' },
  { id: 'job_9j2l4n', source: 'localhost:3000', status: 'extracting', type: 'local', routes: 1, created: '5 mins ago', duration: '32s' },
  { id: 'job_1m3n5p', source: '/build/static', status: 'failed', type: 'static', routes: 45, created: '1 hour ago', duration: '--' },
  { id: 'job_0p4r6q', source: 'https://google.com', status: 'completed', type: 'remote', routes: 8, created: '2 hours ago', duration: '9s' },
];

export default function JobHistoryPage() {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Agent History</h2>
          <p className="text-slate-500 text-sm mt-1">Manage and audit your SEO performance extraction tasks.</p>
        </div>
        <div className="flex gap-2">
            <Button variant="secondary" className="h-9 px-3 text-xs">
                <FileDown className="w-4 h-4 mr-2" /> Export
            </Button>
            <Button variant="primary" className="h-9 px-3 text-xs">
                <RotateCcw className="w-4 h-4 mr-2" /> Refresh
            </Button>
        </div>
      </div>

      <div className="flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <Input placeholder="Search by source or ID..." className="pl-10 h-10" />
        </div>
        <Button variant="secondary" className="h-10">
          <Filter className="w-4 h-4 mr-2" /> Filters
        </Button>
      </div>

      <Card className="overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Job ID</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Source</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Routes</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Time</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Duration</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {MOCK_JOBS.map((job) => (
              <tr key={job.id} className="hover:bg-slate-50/50 transition-colors group">
                <td className="px-6 py-4 text-sm font-mono text-enterprise-600">{job.id}</td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-slate-900 truncate max-w-[200px]">{job.source}</span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase">{job.type}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={cn(
                    "inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide",
                    job.status === 'completed' ? "bg-green-100 text-green-700" :
                    job.status === 'failed' ? "bg-red-100 text-red-700" :
                    "bg-blue-100 text-blue-700 animate-pulse"
                  )}>
                    {job.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600 font-medium">{job.routes}</td>
                <td className="px-6 py-4 text-sm text-slate-500">{job.created}</td>
                <td className="px-6 py-4 text-sm text-slate-500">{job.duration}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <ExternalLink className="w-4 h-4 text-slate-400" />
                    </Button>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </Button>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <MoreVertical className="w-4 h-4 text-slate-400" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      
      <div className="flex justify-center py-4 text-slate-400 text-xs font-medium">
          Showing 4 of 212 jobs // Page 1 of 53
      </div>
    </div>
  );
}
