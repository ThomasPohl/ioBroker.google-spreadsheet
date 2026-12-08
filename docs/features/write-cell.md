# Write Cell

➡️ See the [sendTo API documentation](../sendTo-API.md) for general usage and all available commands.

The write cell feature writes a value to a single cell.

Used API endpoint: https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets.values/batchUpdate

The feature accepts the following parameters:
- `sheet`: The name of the sheet.
- `cell`: The cell address in A1 notation, e.g. `A1`. Only a single cell is allowed; `Sheet1!A1` or ranges are rejected.
- `value`: The value to write.
- `alias` (optional): The spreadsheet alias if you have multiple spreadsheets configured.

The deprecated names `sheetName` and `data` are still accepted.

Values are written with `USER_ENTERED`, so Google parses them like typed input (numbers, dates and formulas).

**Callback result:** `'Message received'` on success, or `{ error: string }` on failure.

## Blockly

![Blockly](../img/blockly-write-cell.png)

The block **write to [instance] on sheet … in cell … the data …** sends `{ sheet, cell, value, alias }`. Enter the sheet name in **on sheet** and only the cell address (e.g. `A1`) in **in cell**. The block waits until the adapter has answered before the next block runs.

## Javascript

```javascript
sendTo('google-spreadsheet.0', 'writeCell', {
    sheet: 'nameOfTab',
    cell: 'A1',
    value: 'Hello, World!',
});
```
