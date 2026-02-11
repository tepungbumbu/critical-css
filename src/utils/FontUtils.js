import fs from 'fs';
import path from 'path';
import { pino } from 'pino';
const logger = pino({ name: 'FontUtils' });
/**
 * Utility for ensuring offline-first font handling.
 */
export class FontUtils {
    /**
     * Converts a local font file to a base64 Data URI.
     * Useful for injection into CSS when external font servers are inaccessible.
     *
     * @param filePath - Absolute path to the font file.
     * @returns Data URI string or null if conversion fails.
     */
    static fontToDataUri(filePath) {
        try {
            if (!fs.existsSync(filePath)) {
                logger.warn({ filePath }, 'Font file not found for conversion');
                return null;
            }
            const extension = path.extname(filePath).slice(1);
            const mimeType = this.getMimeType(extension);
            const data = fs.readFileSync(filePath).toString('base64');
            return `data:${mimeType};base64,${data}`;
        }
        catch (err) {
            logger.error({ err, filePath }, 'Failed to convert font to Data URI');
            return null;
        }
    }
    static getMimeType(ext) {
        switch (ext.toLowerCase()) {
            case 'woff': return 'font/woff';
            case 'woff2': return 'font/woff2';
            case 'ttf': return 'font/ttf';
            case 'otf': return 'font/otf';
            case 'eot': return 'application/vnd.ms-fontobject';
            default: return 'application/octet-stream';
        }
    }
}
//# sourceMappingURL=FontUtils.js.map