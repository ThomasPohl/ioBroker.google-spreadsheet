# Delete multiple sheets

➡️ See the [sendTo API documentation](../sendTo-API.md) for general usage and all available commands.

The delete-sheets feature deletes several sheets (tabs) from a Google Sheets spreadsheet in one request.

Used API endpoint: https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets/batchUpdate

## Parameters

- `sheets`: An array with the names of the sheets to delete.
- `alias` (optional): The spreadsheet alias if you have multiple spreadsheets configured.

The deprecated name `sheetNames` and a plain array message are still accepted.

Names that do not exist in the spreadsheet are skipped without an error. If none of the names exists, the call fails with `No matching sheets found to delete`.

**Callback result:** `'Message received'` on success, or `{ error: string }` on failure.

## Blockly

![Blockly](../img/blockly-delete-sheets.png)

Use the block **delete sheets in [instance] the sheets with names (array)** and connect a list of sheet names, e.g. `["Sheet1", "Sheet2"]`. The block sends `{ sheets, alias }` and waits until the adapter has answered before the next block runs.

> Up to version 1.1.0 the block sent the list under the wrong name and the adapter rejected it with "Missing parameters for deleteSheets". Scripts saved with the old block keep working after the update; opening and saving them regenerates the code.

## JavaScript

```javascript
sendTo('google-spreadsheet.0', 'deleteSheets', { sheets: ['Log', 'Backup'] });
```

This deletes the sheets named "Log" and "Backup" from your spreadsheet.
