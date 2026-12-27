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
var errors_exports = {};
__export(errors_exports, {
  GoogleError: () => GoogleError,
  ensureRequired: () => ensureRequired,
  getErrorHint: () => getErrorHint,
  wrapGoogleError: () => wrapGoogleError
});
module.exports = __toCommonJS(errors_exports);
class GoogleError extends Error {
  code;
  retryAfterSeconds;
  constructor(message, info = {}) {
    super(message);
    this.name = "GoogleError";
    this.code = info.code;
    this.retryAfterSeconds = info.retryAfterSeconds;
  }
}
function extractStatus(error) {
  const raw = error?.code ?? error?.status ?? error?.response?.status;
  const code = typeof raw === "string" ? Number(raw) : raw;
  return typeof code === "number" && Number.isFinite(code) ? code : void 0;
}
function extractRetryAfter(error) {
  const headers = error?.response?.headers;
  const value = headers?.["retry-after"] ?? headers?.get?.("retry-after");
  const seconds = Number(value);
  return value !== void 0 && value !== null && Number.isFinite(seconds) && seconds >= 0 ? seconds : void 0;
}
function getErrorHint(code, message) {
  if (code === 400 && /unable to parse range/i.test(message)) {
    return "Please check the sheet name.";
  }
  switch (code) {
    case 403:
      return "The spreadsheet is not shared with the service account.";
    case 404:
      return "The spreadsheet ID is wrong.";
    case 429:
      return "Quota exceeded. Use batch commands (e.g. writeCells) to reduce the number of requests.";
    default:
      return void 0;
  }
}
function wrapGoogleError(operation, error) {
  const message = error && typeof error === "object" && "message" in error ? String(error.message) : String(error ?? "Unknown error");
  const code = extractStatus(error);
  const hint = getErrorHint(code, message);
  return new GoogleError(`${operation}: ${message}${hint ? ` (${hint})` : ""}`, {
    code,
    retryAfterSeconds: extractRetryAfter(error)
  });
}
function ensureRequired(value, label) {
  if (value === void 0 || value === null || value === "") {
    throw new Error(`Missing parameters for ${label}`);
  }
  return value;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  GoogleError,
  ensureRequired,
  getErrorHint,
  wrapGoogleError
});
//# sourceMappingURL=errors.js.map
