import type { SpreadsheetUtils } from '../google';
import fs from 'node:fs';

/**
 * Handles uploading a local file to a Google Drive folder.
 *
 * @param spreadsheet The SpreadsheetUtils instance to use.
 * @param log The logger instance for logging.
 * @param message The message containing parameters for the operation.
 */
export function handleUpload(
    spreadsheet: SpreadsheetUtils,
    log: ioBroker.Logger,
    message: Record<string, any>,
): Promise<void> {
    const messageData: Record<string, any> = message.message as Record<string, any>;
    const target = messageData.target;
    const parentFolder = messageData.parentFolder;
    const source = messageData.source;
    if (!target || !parentFolder || !source) {
        log.error("Missing parameters for upload: 'target', 'parentFolder', 'source'");
        return Promise.reject(new Error('Missing parameters for upload'));
    }
    let isFile = false;
    try {
        isFile = fs.statSync(source).isFile();
    } catch {
        isFile = false;
    }
    if (!isFile) {
        log.error(`Source file for upload not found or not a regular file: ${source}`);
        return Promise.reject(new Error(`Source file for upload not found: ${source}`));
    }
    return spreadsheet.upload(target, parentFolder, fs.createReadStream(source));
}
