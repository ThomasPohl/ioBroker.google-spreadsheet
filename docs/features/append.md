# Append

➡️ See the [sendTo API documentation](../sendTo-API.md) for general usage and all available commands.

The append feature adds a new row after the last row with data in a sheet.

Used API endpoint: https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets.values/append

The feature accepts the following parameters:
- `sheet`: The name of the sheet to append to. It is passed to Google as the `range` parameter, so an A1 range such as `Sheet1!A1:C1` works too and tells Google which table to extend.
- `values`: The data to append. A single value creates one cell; a one-dimensional array creates one cell per entry in the same row.
- `alias` (optional): The spreadsheet alias if you have multiple spreadsheets configured.

The deprecated names `sheetName` and `data` are still accepted.

Values are written with `USER_ENTERED`, so Google parses them like typed input (numbers, dates and formulas).

**Callback result:** `'Message received'` on success, or `{ error: string }` on failure.

## Blockly

![Blockly](../img/blockly-append.png)

The block **append to [instance] on sheet … the data …** sends `{ sheet, values, alias }`. Connect a list block to **the data** to fill several cells of the new row. The block waits until the adapter has answered before the next block runs.

## Javascript

The following code adds a new row to the sheet. Each of the three array values creates its own cell.

```javascript
sendTo('google-spreadsheet.0', 'append', {
    sheet: 'nameOfTab',
    values: [
        formatDate(new Date(), 'hh:mm'),
        getState('mqtt.0.inverter.total.YieldDay').val,
        getState('mqtt.0.inverter.total.P_AC').val,
    ],
});
```
