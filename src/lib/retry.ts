export interface RetryPolicy {
    /** Total number of attempts including the first one */
    maxAttempts: number;
    /** Delay before the first retry in ms; doubles with every further retry */
    baseDelayMs: number;
    /** Upper limit for a single wait in ms */
    maxDelayMs: number;
    /** Upper limit for the sum of all waits in ms */
    maxTotalWaitMs: number;
}

/**
 * Caller waits for the result (sendTo with callback): keep it short so that scripts do not hang.
 */
export const SYNC_RETRY_POLICY: RetryPolicy = {
    maxAttempts: 2,
    baseDelayMs: 500,
    maxDelayMs: 1000,
    maxTotalWaitMs: 1500,
};

/**
 * Fire-and-forget (sendTo without callback): nobody waits, so we can back off for a long time.
 */
export const ASYNC_RETRY_POLICY: RetryPolicy = {
    maxAttempts: 5,
    baseDelayMs: 1000,
    maxDelayMs: 30000,
    maxTotalWaitMs: 90000,
};

const RETRYABLE_CODES = new Set([429, 500, 502, 503, 504]);

export function isRetryable(error: any): boolean {
    return RETRYABLE_CODES.has(error?.code);
}

export function computeDelay(policy: RetryPolicy, retryNumber: number, error: any, random = Math.random): number {
    const exponential = policy.baseDelayMs * 2 ** (retryNumber - 1);
    const jitter = exponential * 0.2 * random();
    const retryAfterMs = typeof error?.retryAfterSeconds === 'number' ? error.retryAfterSeconds * 1000 : undefined;
    return Math.max(exponential + jitter, retryAfterMs ?? 0);
}

const defaultSleep = (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Runs fn and repeats it on transient errors (429, 5xx) with exponential backoff and jitter.
 * Stops retrying when a single wait or the total wait would exceed the policy limits.
 *
 * @param fn Operation to run
 * @param policy Retry limits
 * @param sleep Waiting function (injectable for tests)
 * @param random Random source for jitter (injectable for tests)
 */
export async function withRetry<T>(
    fn: () => Promise<T>,
    policy: RetryPolicy,
    sleep: (ms: number) => Promise<void> = defaultSleep,
    random: () => number = Math.random,
): Promise<T> {
    let waited = 0;
    for (let attempt = 1; ; attempt++) {
        try {
            return await fn();
        } catch (error: any) {
            if (attempt >= policy.maxAttempts || !isRetryable(error)) {
                throw error;
            }
            const delay = computeDelay(policy, attempt, error, random);
            if (delay > policy.maxDelayMs || waited + delay > policy.maxTotalWaitMs) {
                throw error;
            }
            waited += delay;
            await sleep(delay);
        }
    }
}
