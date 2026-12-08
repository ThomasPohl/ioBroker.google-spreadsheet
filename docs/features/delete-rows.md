# Delete Rows

➡️ See the [sendTo API documentation](../sendTo-API.md) for general usage and all available commands.

The delete-rows feature deletes a block of rows from a sheet. The rows below move up.

Used API endpoint: https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets/batchUpdate

The feature accepts the following parameters:
- `sheet`: The name of the sheet from which rows are deleted.
- `start`: The number of the first row to delete, as shown in Google Sheets (1-based).
- `end`: The number of the last row to delete (1-based, inclusive).
- `alias` (optional): The spreadsheet alias if you have multiple spreadsheets configured.

`start` and `end` must be numbers. For example, `start: 2, end: 4` deletes rows 2, 3 and 4; `start: 5, end: 5` deletes only row 5.

The deprecated name `sheetName` is still accepted.

**Callback result:** `'Message received'` on success, or `{ error: string }` on failure.

## Blockly

![Blockly](../img/blockly-delete-rows.png)

The block **delete from [instance] on sheet … line … to …** sends `{ sheet, start, end, alias }` with the same 1-based, inclusive row numbers. The block waits until the adapter has answered before the next block runs.

> Up to version 1.1.0 the block sent the rows in a different format and the adapter rejected it with "Missing parameters for deleteRows". Scripts saved with the old block keep working after the update; opening and saving them regenerates the code.

## Javascript

The following code deletes rows 2 to 10 of the sheet:

```javascript
sendTo('google-spreadsheet.0', 'deleteRows', {
    sheet: 'yourSheetName',
    start: 2,
    end: 10,
});
```
