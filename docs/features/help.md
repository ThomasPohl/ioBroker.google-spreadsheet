# Help

➡️ See the [sendTo API documentation](../sendTo-API.md) for general usage and all available commands.

The help command describes all commands of the adapter in English, for AI agents (for example ioBroker.pi-agent, or an MCP server with `send_to`) and for script authors. It does not call Google, so it also answers when the instance is not configured yet.

Used API endpoint: none, the answer is built into the adapter.

The command takes no parameters. Send an empty object `{}`.

**Callback result:** An object `{ help, commands }`:
- `help`: a text that describes every command with its parameters, results and examples, the meaning of `alias`, the row and column counting, the states, and hints on how an agent should talk to the user (for example, to delete or overwrite data only on the user's explicit request).
- `commands`: an array with one entry `{ command, write }` per command. `write` is `true` when the command changes the spreadsheet or Google Drive, and `false` for `help`, `readCell`, `readRange` and `getLastRow`.

Without a callback the adapter does not answer. `io-package.json` announces the command with `common.supportedMessages.help`.

## Blockly

There is no Blockly block for help.

## Javascript

```javascript
sendTo('google-spreadsheet.0', 'help', {}, response => {
    console.log(response.help);
    const writing = response.commands.filter(c => c.write).map(c => c.command);
    console.log('Commands that change data:', writing.join(', '));
});
```
