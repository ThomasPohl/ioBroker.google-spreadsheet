export interface GoogleErrorInfo {
    /** HTTP status code of the failed Google call, if known */
    code?: number;
    /** Seconds requested by Google via the Retry-After header, if present */
    retryAfterSeconds?: number;
}

export class GoogleError extends Error implements GoogleErrorInfo {
    public code?: number;
    public retryAfterSeconds?: number;

    public constructor(message: string, info: GoogleErrorInfo = {}) {
        super(message);
        this.name = 'GoogleError';
        this.code = info.code;
        this.retryAfterSeconds = info.retryAfterSeconds;
    }
}

function extractStatus(error: any): number | undefined {
    const raw = error?.code ?? error?.status ?? error?.response?.status;
    const code = typeof raw === 'string' ? Number(raw) : raw;
    return typeof code === 'number' && Number.isFinite(code) ? code : undefined;
}

function extractRetryAfter(error: any): number | undefined {
    const headers = error?.response?.headers;
    const value = headers?.['retry-after'] ?? headers?.get?.('retry-after');
    const seconds = Number(value);
    return value !== undefined && value !== null && Number.isFinite(seconds) && seconds >= 0 ? seconds : undefined;
}

/**
 * Returns an actionable hint for common Google API errors.
 *
 * @param code HTTP status code
 * @param message Original error message
 */
export function getErrorHint(code: number | undefined, message: string): string | undefined {
    if (code === 400 && /unable to parse range/i.test(message)) {
        return 'Please check the sheet name.';
    }
    switch (code) {
        case 403:
            return 'The spreadsheet is not shared with the service account.';
        case 404:
            return 'The spreadsheet ID is wrong.';
        case 429:
            return 'Quota exceeded. Use batch commands (e.g. writeCells) to reduce the number of requests.';
        default:
            return undefined;
    }
}

export function wrapGoogleError(operation: string, error: any): Error {
    const message =
        error && typeof error === 'object' && 'message' in error
            ? String(error.message)
            : String(error ?? 'Unknown error');
    const code = extractStatus(error);
    const hint = getErrorHint(code, message);
    return new GoogleError(`${operation}: ${message}${hint ? ` (${hint})` : ''}`, {
        code,
        retryAfterSeconds: extractRetryAfter(error),
    });
}

export function ensureRequired<T>(value: T | undefined | null, label: string): T {
    if (value === undefined || value === null || value === '') {
        throw new Error(`Missing parameters for ${label}`);
    }
    return value;
}
