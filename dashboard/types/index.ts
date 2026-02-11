export type SourceType = 'remote' | 'localhost' | 'static' | 'file';

export type JobStatus = 'pending' | 'preparing' | 'extracting' | 'processing' | 'completed' | 'failed';

export interface Viewport {
  width: number;
  height: number;
  mobile?: boolean;
}

export interface ExtractionOptions {
  viewports: Viewport[];
  timeout?: number;
  userAgent?: string;
  forceInclude?: string[];
  customHeaders?: Record<string, string>;
  minify?: boolean;
}

export interface Job {
  id: string;
  source: string;
  type: SourceType;
  status: JobStatus;
  progress: number;
  createdAt: string;
  completedAt?: string;
  error?: string;
  options: ExtractionOptions;
  results?: {
    css: string;
    stats: {
      originalSize: number;
      criticalSize: number;
      duration: number;
    };
  };
}

export interface JobLog {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  jobId: string;
}
