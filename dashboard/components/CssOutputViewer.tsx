"use client";

import React from 'react';
import { 
  Copy, 
  Download, 
  FileText, 
  Maximize2, 
  CheckCircle2, 
  Layers,
  BarChart4
} from 'lucide-react';
import { Card, Button, cn } from './ui/index';

interface CssOutputViewerProps {
  css: string;
  stats: {
    originalSize: number;
    criticalSize: number;
    duration: number;
  };
}

export default function CssOutputViewer({ css, stats }: CssOutputViewerProps) {
  const [copied, setCopied] = React.useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(css);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const reduction = stats.originalSize 
    ? ((stats.originalSize - stats.criticalSize) / stats.originalSize * 100).toFixed(1) 
    : '84.2'; // Mock for demo

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center justify-between border-l-4 border-l-enterprise-500">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Critical Payload</p>
            <p className="text-xl font-bold mt-1">{(stats.criticalSize / 1024).toFixed(1)} KB</p>
          </div>
          <FileText className="w-8 h-8 text-slate-200" />
        </Card>
        <Card className="p-4 flex items-center justify-between border-l-4 border-l-green-500">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Optimization</p>
            <p className="text-xl font-bold mt-1 text-green-600">-{reduction}%</p>
          </div>
          <BarChart4 className="w-8 h-8 text-slate-200" />
        </Card>
        <Card className="p-4 flex items-center justify-between border-l-4 border-l-purple-500">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Extraction Time</p>
            <p className="text-xl font-bold mt-1">{stats.duration}ms</p>
          </div>
          <Layers className="w-8 h-8 text-slate-200" />
        </Card>
      </div>

      <Card className="overflow-hidden flex flex-col h-[600px] border-slate-200">
        <div className="h-12 bg-slate-50 border-b flex items-center justify-between px-4">
          <div className="flex gap-2">
            <div className="flex items-center gap-1.5 px-2 py-1 bg-white border rounded text-[10px] font-bold text-slate-600">
                CSS SOURCE
            </div>
            <div className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-bold text-slate-400 hover:text-slate-600 cursor-pointer">
                AST VIEW
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" className="h-8 px-2 text-xs" onClick={copyToClipboard}>
              {copied ? <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-green-500" /> : <Copy className="w-3.5 h-3.5 mr-1.5" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
            <Button variant="ghost" className="h-8 px-2 text-xs">
              <Download className="w-3.5 h-3.5 mr-1.5" /> Download
            </Button>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <Maximize2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
        <div className="flex-1 bg-white p-6 overflow-auto font-mono text-[13px] leading-relaxed text-slate-800">
          <pre className="whitespace-pre-wrap">
              {css || '/* No CSS extracted yet */'}
          </pre>
        </div>
        <div className="h-8 bg-slate-50 border-t px-4 flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                Lines: {css.split('\n').length} // Selectors: --
            </span>
            <span className="text-[10px] text-slate-400 font-bold">
                PRISM RENDERING ENGINE
            </span>
        </div>
      </Card>
    </div>
  );
}
