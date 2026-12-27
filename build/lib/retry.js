"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var retry_exports = {};
__export(retry_exports, {
  ASYNC_RETRY_POLICY: () => ASYNC_RETRY_POLICY,
  SYNC_RETRY_POLICY: () => SYNC_RETRY_POLICY,
  computeDelay: () => computeDelay,
  isRetryable: () => isRetryable,
  withRetry: () => withRetry
});
module.exports = __toCommonJS(retry_exports);
const SYNC_RETRY_POLICY = {
  maxAttempts: 2,
  baseDelayMs: 500,
  maxDelayMs: 1e3,
  maxTotalWaitMs: 1500
};
const ASYNC_RETRY_POLICY = {
  maxAttempts: 5,
  baseDelayMs: 1e3,
  maxDelayMs: 3e4,
  maxTotalWaitMs: 9e4
};
const RETRYABLE_CODES = /* @__PURE__ */ new Set([429, 500, 502, 503, 504]);
function isRetryable(error) {
  return RETRYABLE_CODES.has(error?.code);
}
function computeDelay(policy, retryNumber, error, random = Math.random) {
  const exponential = policy.baseDelayMs * 2 ** (retryNumber - 1);
  const jitter = exponential * 0.2 * random();
  const retryAfterMs = typeof error?.retryAfterSeconds === "number" ? error.retryAfterSeconds * 1e3 : void 0;
  return Math.max(exponential + jitter, retryAfterMs ?? 0);
}
const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function withRetry(fn, policy, sleep = defaultSleep, random = Math.random) {
  let waited = 0;
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (error) {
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ASYNC_RETRY_POLICY,
  SYNC_RETRY_POLICY,
  computeDelay,
  isRetryable,
  withRetry
});
//# sourceMappingURL=retry.js.map
