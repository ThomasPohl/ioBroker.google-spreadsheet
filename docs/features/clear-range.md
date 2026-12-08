# Clear Range

➡️ See the [sendTo API documentation](../sendTo-API.md) for general usage and all available commands.
The clear range feature clears all values in a rectangular cell area.

Used API endpoint: https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets.values/clear

The feature accepts the following parameters:
- `sheet`: The name of the sheet.
- `range`: The A1 range, for example `A1:C10`. If the range already contains a sheet name (`Other!A1:C10`), it is used as is and `sheet` is ignored.
- `alias` (optional): The spreadsheet alias if you have multiple spreadsheets configured.

**Callback result:** `'Message received'` on success, or `{ error: string }` on failure.

Only the values are cleared; formatting stays. The deprecated names `sheetName` and `cellRange` are still accepted.

## Blockly

The block **clear range in [instance] sheet … range …** sends `{ sheet, range, alias }` and waits until the adapter has answered before the next block runs.

## Javascript

```javascript
sendTo(
  'google-spreadsheet.0',
  'clearRange',
  { sheet: 'Sheet1', range: 'A1:B10', alias: 'main' },
  response => {
    console.log(response);
  },
);
```
