"use client";

import React from 'react';
import Link from 'next/link';
import { 
  Zap, 
  TrendingDown, 
  Clock, 
  CheckCircle2, 
  ArrowUpRight,
  PlusCircle,
  Activity
} from 'lucide-react';
import { Card, Button, cn } from '@/components/ui/index';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

const CHART_DATA = [
  { name: 'Mon', reduction: 72 },
  { name: 'Tue', reduction: 84 },
  { name: 'Wed', reduction: 78 },
  { name: 'Thu', reduction: 91 },
  { name: 'Fri', reduction: 85 },
  { name: 'Sat', reduction: 88 },
  { name: 'Sun', reduction: 82 },
];

export default function DashboardOverviewPage() {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Platform Overview</h2>
          <p className="text-slate-500 text-sm mt-1">Real-time health and optimization metrics for your enterprise assets.</p>
        </div>
        <Link href="/jobs/new">
          <Button variant="primary">
            <PlusCircle className="w-4 h-4 mr-2" /> Start New Extraction
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Extractions', value: '1,248', icon: Zap, color: 'text-enterprise-600', bg: 'bg-enterprise-50' },
          { label: 'Avg Payload Reduction', value: '82.4%', icon: TrendingDown, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'System Uptime', value: '99.9%', icon: CheckCircle2, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Avg Process Time', value: '12.4s', icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map((stat) => (
          <Card key={stat.label} className="p-6">
            <div className="flex items-center gap-4">
              <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center", stat.bg)}>
                <stat.icon className={cn("w-6 h-6", stat.color)} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-800 flex items-center">
              <Activity className="w-4 h-4 mr-2 text-enterprise-600" />
              Optimization Trends
            </h3>
            <div className="flex gap-2">
              <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded">LAST 7 DAYS</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={CHART_DATA}>
                  <defs>
                    <linearGradient id="colorRed" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                    dy={10}
                  />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    labelStyle={{ fontWeight: 'bold', fontSize: '12px', marginBottom: '4px' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="reduction" 
                    stroke="#0ea5e9" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorRed)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full bg-slate-50 animate-pulse rounded-lg" />
            )}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-bold text-slate-800 mb-6 flex items-center">
             Recent Activity
          </h3>
          <div className="space-y-6">
            {[
              { title: 'Project X Landing', time: '2 mins ago', status: 'completed' },
              { title: 'Local Deployment', time: '12 mins ago', status: 'completed' },
              { title: 'Staging API Ref', time: '1 hour ago', status: 'failed' },
              { title: 'Enterprise Blog', time: '2 hours ago', status: 'completed' },
            ].map((activity, i) => (
              <div key={i} className="flex items-start gap-4">
                <div className={cn(
                  "w-2 h-2 rounded-full mt-2",
                  activity.status === 'completed' ? "bg-green-500" : "bg-red-500"
                )} />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-800">{activity.title}</p>
                  <p className="text-xs text-slate-400 mt-1">{activity.time} // {activity.status}</p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-300" />
              </div>
            ))}
          </div>
          <Button variant="secondary" className="w-full mt-8 text-xs font-bold">
            View Full Audit Trail
          </Button>
        </Card>
      </div>
    </div>
  );
}
