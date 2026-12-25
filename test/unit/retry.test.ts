import { expect } from 'chai';
import { ASYNC_RETRY_POLICY, SYNC_RETRY_POLICY, withRetry } from '../../src/lib/retry';
import { wrapGoogleError } from '../../src/lib/errors';

describe('withRetry', () => {
    const noJitter = (): number => 0;

    function failing(times: number, code: number, retryAfterSeconds?: number): () => Promise<string> {
        let calls = 0;
        return () => {
            calls++;
            if (calls <= times) {
                return Promise.reject(
                    wrapGoogleError('op', {
                        code,
                        message: 'boom',
                        response: {
                            headers:
                                retryAfterSeconds === undefined ? {} : { 'retry-after': String(retryAfterSeconds) },
                        },
                    }),
                );
            }
            return Promise.resolve('ok');
        };
    }

    it('retries transient errors with exponential backoff (async policy)', async () => {
        const waits: number[] = [];
        const result = await withRetry(
            failing(3, 429),
            ASYNC_RETRY_POLICY,
            ms => {
                waits.push(ms);
                return Promise.resolve();
            },
            noJitter,
        );
        expect(result).to.equal('ok');
        expect(waits).to.deep.equal([1000, 2000, 4000]);
    });

    it('does not retry non-transient errors', async () => {
        const waits: number[] = [];
        await withRetry(
            failing(1, 404),
            ASYNC_RETRY_POLICY,
            ms => {
                waits.push(ms);
                return Promise.resolve();
            },
            noJitter,
        ).then(
            () => expect.fail('should reject'),
            err => expect(err.code).to.equal(404),
        );
        expect(waits).to.be.empty;
    });

    it('sync policy retries at most once with a short wait', async () => {
        const waits: number[] = [];
        await withRetry(
            failing(5, 503),
            SYNC_RETRY_POLICY,
            ms => {
                waits.push(ms);
                return Promise.resolve();
            },
            noJitter,
        ).catch(() => undefined);
        expect(waits).to.deep.equal([500]);
    });

    it('sync policy gives up immediately when Retry-After is long', async () => {
        const waits: number[] = [];
        await withRetry(
            failing(1, 429, 30),
            SYNC_RETRY_POLICY,
            ms => {
                waits.push(ms);
                return Promise.resolve();
            },
            noJitter,
        ).then(
            () => expect.fail('should reject'),
            err => expect(err.code).to.equal(429),
        );
        expect(waits).to.be.empty;
    });

    it('async policy honours Retry-After', async () => {
        const waits: number[] = [];
        await withRetry(
            failing(1, 429, 10),
            ASYNC_RETRY_POLICY,
            ms => {
                waits.push(ms);
                return Promise.resolve();
            },
            noJitter,
        );
        expect(waits).to.deep.equal([10000]);
    });
});

describe('wrapGoogleError hints', () => {
    it('adds hints and keeps the status code', () => {
        const e: any = wrapGoogleError('Op', { code: 403, message: 'denied' });
        expect(e.message).to.contain('not shared with the service account');
        expect(e.code).to.equal(403);
        expect(wrapGoogleError('Op', { code: 404, message: 'x' }).message).to.contain('spreadsheet ID');
        expect(wrapGoogleError('Op', { code: 400, message: 'Unable to parse range: X' }).message).to.contain(
            'sheet name',
        );
        expect(wrapGoogleError('Op', { code: 429, message: 'x' }).message).to.contain('batch');
        expect(wrapGoogleError('Op', new Error('plain')).message).to.equal('Op: plain');
    });
});
