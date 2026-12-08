# Read Range

➡️ See the [sendTo API documentation](../sendTo-API.md) for general usage and all available commands.

The read range feature reads a rectangular area from a sheet.

Used API endpoint: https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets.values/get

The feature accepts the following parameters:
- `sheet`: The name of the sheet.
- `range`: The A1 range, for example `A1:B10`. If the range already contains a sheet name (`Other!A1:B10`), it is used as is and `sheet` is ignored.
- `alias` (optional): The spreadsheet alias if you have multiple spreadsheets configured.

The deprecated names `sheetName` and `cellRange` are still accepted.

**Callback result:** The values as a 2D array (`[['a', 'b'], ['c', 'd']]`), not wrapped in an object. Google leaves out empty rows and cells at the end, so rows can be shorter than the range. An empty range returns `[]`. On failure, the callback receives `{ error: string }`.

## Blockly

The block **read range from [instance] sheet … range …** returns the values as a list of lists, which can be used with the list blocks. If the adapter reports an error, the block returns the error object `{ error }` instead of a list.

## Javascript

```javascript
sendTo('google-spreadsheet.0', 'readRange', { sheet: 'Sheet1', range: 'A1:B5', alias: 'main' }, response => {
    console.log(response);
});
```
