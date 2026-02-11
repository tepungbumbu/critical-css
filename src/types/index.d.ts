/**
 * Functional Result type for error handling without throwing.
 */
export type Result<T, E = Error> = {
    success: true;
    value: T;
} | {
    success: false;
    error: E;
};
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
    ignoreOptions?: string[];
    customHeaders?: Record<string, string>;
}
export interface ExtractionResult {
    css: string;
    stats: {
        originalSize: number;
        criticalSize: number;
        duration: number;
    };
}
export type JobStatus = 'pending' | 'preparing' | 'extracting' | 'processing' | 'completed' | 'failed';
export interface JobMetadata {
    id: string;
    source: string;
    type: 'remote' | 'local' | 'static' | 'file';
    status: JobStatus;
    retryCount: number;
    error?: string;
}
//# sourceMappingURL=index.d.ts.map