/**
 * Utility for ensuring offline-first font handling.
 */
export declare class FontUtils {
    /**
     * Converts a local font file to a base64 Data URI.
     * Useful for injection into CSS when external font servers are inaccessible.
     *
     * @param filePath - Absolute path to the font file.
     * @returns Data URI string or null if conversion fails.
     */
    static fontToDataUri(filePath: string): string | null;
    private static getMimeType;
}
//# sourceMappingURL=FontUtils.d.ts.map