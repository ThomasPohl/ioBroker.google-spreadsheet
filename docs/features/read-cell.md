# Read Cell

➡️ See the [sendTo API documentation](../sendTo-API.md) for general usage and all available commands.

The read cell feature reads the value of a single cell.

Used API endpoint: https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets.values/get

The feature accepts the following parameters:
- `sheet`: The name of the sheet.
- `cell`: The cell address in A1 notation, e.g. `A1`. Only a single cell is allowed; `Sheet1!A1` or ranges such as `A1:B2` are rejected. Use [Read Range](read-range.md) for more than one cell.
- `alias` (optional): The spreadsheet alias if you have multiple spreadsheets configured.

The deprecated name `sheetName` is still accepted.

**Callback result:** The formatted cell value as Google shows it (usually a string, e.g. `'42'`), not wrapped in an object. If the cell is empty, the callback receives `{ error: 'No data found' }`. Other failures also return `{ error: string }`.

## Blockly

![Blockly](../img/blockly-read-cell.png)

The block **read from [instance] sheet … cell …** returns the cell value. Enter the sheet name in **sheet** and only the cell address (e.g. `A1`) in **cell**. If the adapter reports an error, for example because the cell is empty, the block returns the error object `{ error }` instead of a value.

## Javascript

```javascript
sendTo('google-spreadsheet.0', 'readCell', { sheet: 'nameOfTab', cell: 'A1' }, response => {
    if (response && response.error) {
        console.error(response.error);
    } else {
        console.log(response);
    }
});
```
