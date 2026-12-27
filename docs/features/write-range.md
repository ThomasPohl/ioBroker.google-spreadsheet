# Write Range

➡️ See the [sendTo API documentation](../sendTo-API.md) for general usage and all available commands.
The write range feature writes a rectangular data block to a sheet in Google Sheets.

Used API endpoint: https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets.values/update

The feature accepts the following parameters:
- `sheet`: The name of the sheet.
- `range`: The A1 range, for example `A1:B10`. If the range already contains a sheet name (`Other!A1:B10`), it is used as is and `sheet` is ignored.
- `values`: A 2D array such as `[['a', 'b'], ['c', 'd']]`. A one-dimensional array is written as one row, a single value as one cell.
- `alias` (optional): The spreadsheet alias if you have multiple spreadsheets configured.

**Callback result:** `'Message received'` on success, or `{ error: string }` on failure.

The deprecated names `sheetName`, `cellRange` and `data` are still accepted. Values are written with `USER_ENTERED`, so Google parses them like typed input.

## Blockly

The block **write range to [instance] sheet … range … values …** sends `{ sheet, range, values, alias }`. Connect a list of lists to **values**; the toolbox entry already contains a nested list as an example. The block waits until the adapter has answered before the next block runs.

## Javascript

```javascript
sendTo(
  'google-spreadsheet.0',
  'writeRange',
  {
    sheet: 'Sheet1',
    range: 'A1:B2',
    values: [['Temperature', 'Humidity'], ['21', '45']],
    alias: 'main',
  },
  response => {
    console.log(response);
  },
);
```
