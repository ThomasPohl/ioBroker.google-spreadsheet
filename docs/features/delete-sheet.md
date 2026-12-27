# Delete Sheet

➡️ See the [sendTo API documentation](../sendTo-API.md) for general usage and all available commands.

The delete-sheet feature deletes a sheet (tab) from a Google Sheets spreadsheet.

Used API endpoint: https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets/batchUpdate

The feature accepts the following parameters:
- `sheet`: The name of the sheet to delete.
- `alias` (optional): The spreadsheet alias if you have multiple spreadsheets configured.

The deprecated name `sheetName` and a plain string message are still accepted.

**Callback result:** `'Message received'` on success, or `{ error: string }` on failure (for example if no sheet with that name exists).

## Blockly

![Blockly](../img/blockly-delete-sheet.png)

The block sends `{ sheet, alias }` and waits until the adapter has answered before the next block runs.

## Javascript

```javascript
sendTo('google-spreadsheet.0', 'deleteSheet', { sheet: 'nameOfSheet' });
```
