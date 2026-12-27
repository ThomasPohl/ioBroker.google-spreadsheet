"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var main_exports = {};
__export(main_exports, {
  GoogleSpreadsheet: () => GoogleSpreadsheet
});
module.exports = __toCommonJS(main_exports);
var utils = __toESM(require("@iobroker/adapter-core"));
var import_google = require("./lib/google");
var import_commandRegistry = require("./lib/commandRegistry");
var import_help = require("./lib/help");
var import_retry = require("./lib/retry");
class GoogleSpreadsheet extends utils.Adapter {
  spreadsheet;
  /**
   * Creates an instance of the adapter class.
   *
   * @param options The adapter options
   */
  constructor(options = {}) {
    super({
      ...options,
      name: "google-spreadsheet"
    });
    this.on("ready", this.onReady.bind(this));
    this.on("message", this.onMessage.bind(this));
    this.on("unload", this.onUnload.bind(this));
    this.spreadsheet = new import_google.SpreadsheetUtils(this.config, this.log);
  }
  migrateSpreadhseetIdToTableIfNeeded() {
    if (this.config.spreadsheetId && this.config.spreadsheetId.length > 0 && (!this.config.spreadsheets || this.config.spreadsheets.length === 0)) {
      this.log.info(`Migrating spreadsheetId ${this.config.spreadsheetId} to spreadsheets table`);
      this.config.spreadsheets = [
        {
          spreadsheetId: this.config.spreadsheetId,
          alias: "default",
          isDefault: true
        }
      ];
      this.config.spreadsheetId = "";
      this.extendForeignObject(`system.adapter.${this.name}.${this.instance}`, { native: this.config }, () => {
        this.log.info("Migration completed");
      });
    }
  }
  /**
   * Is called when databases are connected and adapter received configuration.
   */
  async onReady() {
    this.migrateSpreadhseetIdToTableIfNeeded();
    if (this.config.privateKey && this.config.serviceAccountEmail && (this.config.spreadsheets?.length ?? 0) > 0) {
      await this.setState("info.connection", true, true);
      this.log.info("Google-spreadsheet adapter configured");
    } else {
      await this.setState("info.connection", false, true);
      this.log.warn("Google-spreadsheet adapter not configured");
    }
    await this.encryptPrivateKeyIfNeeded();
    this.spreadsheet = new import_google.SpreadsheetUtils(this.config, this.log);
  }
  async encryptPrivateKeyIfNeeded() {
    if (this.config.privateKey && this.config.privateKey.length > 0) {
      await this.getForeignObjectAsync(`system.adapter.${this.name}.${this.instance}`).then((data) => {
        if (data && data.native && data.native.privateKey && !data.native.privateKey.startsWith("$/aes")) {
          this.config.privateKey = data.native.privateKey;
          data.native.privateKey = this.encrypt(data.native.privateKey);
          this.extendForeignObject(`system.adapter.${this.name}.${this.instance}`, data).then(() => {
            this.log.info("privateKey is stored now encrypted");
          }).catch((err) => {
            this.log.error(`Cannot store encrypted privateKey: ${err}`);
          });
        }
      });
    }
  }
  /**
   * Is called when adapter shuts down - callback has to be called under any circumstances!
   *
   * @param callback Callback so the adapter can shut down
   */
  onUnload(callback) {
    try {
      callback();
    } catch (e) {
      this.log.error(`Error during unload: ${JSON.stringify(e)}`);
      callback();
    }
  }
  /**
   * Some message was sent to this instance over message box. Used by email, pushover, text2speech, ...
   * Using this method requires "common.messagebox" property to be set to true in io-package.json
   *
   * @param obj The message object
   */
  onMessage(obj) {
    this.log.debug(`Received message: ${JSON.stringify(obj)}`);
    if (typeof obj === "object" && obj.command === "help") {
      if (obj.callback) {
        this.sendTo(obj.from, obj.command, { help: import_help.HELP, commands: import_help.COMMANDS }, obj.callback);
      }
      return;
    }
    if (typeof obj === "object" && obj.message) {
      if (obj.command && obj.command in import_commandRegistry.COMMAND_REGISTRY) {
        const command = obj.command;
        this.log.debug(import_commandRegistry.COMMAND_REGISTRY[command].logMessage);
        const policy = obj.callback ? import_retry.SYNC_RETRY_POLICY : import_retry.ASYNC_RETRY_POLICY;
        (0, import_retry.withRetry)(() => import_commandRegistry.COMMAND_REGISTRY[command].handler(this.spreadsheet, this.log, obj), policy).then((result) => {
          if (obj.callback) {
            const response = result === void 0 || result === null ? "Message received" : result;
            this.sendTo(obj.from, obj.command, response, obj.callback);
          }
        }).catch((error) => {
          this.log.error(`Cannot ${obj.command}: ${error}`);
          if (obj.callback) {
            const code = error.code;
            this.sendTo(
              obj.from,
              obj.command,
              code === void 0 ? { error: error.message } : { error: error.message, code },
              obj.callback
            );
          }
        });
      } else {
        this.log.warn(`unknown command: ${obj.command}`);
      }
    }
  }
}
if (require.main !== module) {
  module.exports = (options) => new GoogleSpreadsheet(options);
  module.exports.GoogleSpreadsheet = GoogleSpreadsheet;
} else {
  (() => new GoogleSpreadsheet())();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  GoogleSpreadsheet
});
//# sourceMappingURL=main.js.map
