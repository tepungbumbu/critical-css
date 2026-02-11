import { pino } from 'pino';
const logger = pino({ name: 'MemoryMonitor' });
export function startMemoryMonitoring(thresholdMb = 1024) {
    const checkMemory = () => {
        const memory = process.memoryUsage();
        const heapUsedMb = memory.heapUsed / 1024 / 1024;
        if (heapUsedMb > thresholdMb) {
            logger.warn({
                heapUsedMb: heapUsedMb.toFixed(2),
                thresholdMb,
                externalMb: (memory.external / 1024 / 1024).toFixed(2)
            }, 'High memory usage detected');
        }
    };
    // Check every 30 seconds
    const interval = setInterval(checkMemory, 30000);
    interval.unref(); // Don't keep the process alive just for this
}
//# sourceMappingURL=monitor.js.map