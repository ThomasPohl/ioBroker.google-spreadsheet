# Write multiple cells

➡️ See the [sendTo API documentation](../sendTo-API.md) for general usage and all available commands.

The write-cells feature writes values to several cells in one request. The cells can be on different sheets of the same spreadsheet.

Used API endpoint: https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets.values/batchUpdate

## Parameters

- `cells`: Array of objects with the following properties:
  - `sheet`: Name of the sheet
  - `cell`: Cell address in A1 notation (e.g. `A1`)
  - `value`: Value to write
- `alias` (optional): The spreadsheet alias if you have multiple spreadsheets configured.

The deprecated names `sheetName` and `data` are still accepted in the entries of `cells`. All entries are checked before anything is written; if one entry is missing a field or has an invalid cell address, nothing is written.

**Callback result:** `'Message received'` on success, or `{ error: string }` on failure.

## Blockly

![Blockly](../img/blockly-write-cells.png)

Use the block **write cells to [instance] cells** and add one or more cell blocks.
Each cell block lets you specify:
- **Sheet**: The name of the sheet
- **Cell**: The cell address (e.g. `A1`)
- **Data**: The value to write

Example Blockly setup:
- write cells to `google-spreadsheet.0`
  - Sheet: `Log`, Cell: `A1`, Data: `Hello`
  - Sheet: `Log`, Cell: `B1`, Data: `World`

Unlike most other blocks, this block does not wait for the adapter's answer before the next block runs.

## JavaScript

```javascript
sendTo('google-spreadsheet.0', 'writeCells', {
    cells: [
        { sheet: 'Log', cell: 'A1', value: 'Temperature' },
        { sheet: 'Log', cell: 'B1', value: 22.5 },
    ],
});
```

This writes "Temperature" to cell A1 and 22.5 to cell B1 in the sheet "Log".
