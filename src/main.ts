import * as utils from '@iobroker/adapter-core';

import { SpreadsheetUtils } from './lib/google';
import { COMMAND_REGISTRY } from './lib/commandRegistry';
import { COMMANDS, HELP } from './lib/help';
import { ASYNC_RETRY_POLICY, SYNC_RETRY_POLICY, withRetry } from './lib/retry';

/**
 * The adapter class
 */
class GoogleSpreadsheet extends utils.Adapter {
    private spreadsheet: SpreadsheetUtils;

    /**
     * Creates an instance of the adapter class.
     *
     * @param options The adapter options
     */
    public constructor(options: Partial<utils.AdapterOptions> = {}) {
        super({
            ...options,
            name: 'google-spreadsheet',
        });
        this.on('ready', this.onReady.bind(this));
        this.on('message', this.onMessage.bind(this));
        this.on('unload', this.onUnload.bind(this));
        this.spreadsheet = new SpreadsheetUtils(this.config, this.log);
    }

    private migrateSpreadhseetIdToTableIfNeeded(): void {
        if (
            this.config.spreadsheetId &&
            this.config.spreadsheetId.length > 0 &&
            (!this.config.spreadsheets || this.config.spreadsheets.length === 0)
        ) {
            this.log.info(`Migrating spreadsheetId ${this.config.spreadsheetId} to spreadsheets table`);
            this.config.spreadsheets = [
                {
                    spreadsheetId: this.config.spreadsheetId,
                    alias: 'default',
                    isDefault: true,
                },
            ];
            this.config.spreadsheetId = '';
            this.extendForeignObject(`system.adapter.${this.name}.${this.instance}`, { native: this.config }, () => {
                this.log.info('Migration completed');
            });
        }
    }
    /**
     * Is called when databases are connected and adapter received configuration.
     */
    private async onReady(): Promise<void> {
        // Initialize your adapter here
        this.migrateSpreadhseetIdToTableIfNeeded();

        if (this.config.privateKey && this.config.serviceAccountEmail && (this.config.spreadsheets?.length ?? 0) > 0) {
            await this.setState('info.connection', true, true);
            this.log.info('Google-spreadsheet adapter configured');
        } else {
            await this.setState('info.connection', false, true);
            this.log.warn('Google-spreadsheet adapter not configured');
        }
        await this.encryptPrivateKeyIfNeeded();

        this.spreadsheet = new SpreadsheetUtils(this.config, this.log);
    }

    private async encryptPrivateKeyIfNeeded(): Promise<void> {
        if (this.config.privateKey && this.config.privateKey.length > 0) {
            await this.getForeignObjectAsync(`system.adapter.${this.name}.${this.instance}`).then(data => {
                if (data && data.native && data.native.privateKey && !data.native.privateKey.startsWith('$/aes')) {
                    this.config.privateKey = data.native.privateKey;
                    data.native.privateKey = this.encrypt(data.native.privateKey);
                    this.extendForeignObject(`system.adapter.${this.name}.${this.instance}`, data)
                        .then(() => {
                            this.log.info('privateKey is stored now encrypted');
                        })
                        .catch(err => {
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
    private onUnload(callback: () => void): void {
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
    private onMessage(obj: ioBroker.Message): void {
        this.log.debug(`Received message: ${JSON.stringify(obj)}`);
        if (typeof obj === 'object' && obj.command === 'help') {
            // Description of all commands for AI agents; works without configuration and without a message object.
            if (obj.callback) {
                this.sendTo(obj.from, obj.command, { help: HELP, commands: COMMANDS }, obj.callback);
            }
            return;
        }
        if (typeof obj === 'object' && obj.message) {
            if (obj.command && obj.command in COMMAND_REGISTRY) {
                const command = obj.command as keyof typeof COMMAND_REGISTRY;
                this.log.debug(COMMAND_REGISTRY[command].logMessage);
                // With callback the caller waits for the answer: retry only briefly. Without callback nobody waits.
                const policy = obj.callback ? SYNC_RETRY_POLICY : ASYNC_RETRY_POLICY;
                withRetry(
                    () => COMMAND_REGISTRY[command].handler(this.spreadsheet, this.log, obj),
                    policy,
                    ms => new Promise<void>(resolve => this.setTimeout(resolve, ms)),
                )
                    .then((result: any) => {
                        if (obj.callback) {
                            // Only commands without a result get the placeholder; keep falsy results such as 0 (getLastRow).
                            const response = result === undefined || result === null ? 'Message received' : result;
                            this.sendTo(obj.from, obj.command, response, obj.callback);
                        }
                    })
                    .catch((error: Error) => {
                        this.log.error(`Cannot ${obj.command}: ${error}`);
                        if (obj.callback) {
                            const code = (error as any).code;
                            this.sendTo(
                                obj.from,
                                obj.command,
                                code === undefined ? { error: error.message } : { error: error.message, code },
                                obj.callback,
                            );
                        }
                    });
            } else {
                this.log.warn(`unknown command: ${obj.command}`);
            }
        }
    }
}

export { GoogleSpreadsheet };

if (require.main !== module) {
    module.exports = (options: Partial<utils.AdapterOptions> | undefined) => new GoogleSpreadsheet(options);
    module.exports.GoogleSpreadsheet = GoogleSpreadsheet;
} else {
    (() => new GoogleSpreadsheet())();
}
