# Create Sheet

➡️ See the [sendTo API documentation](../sendTo-API.md) for general usage and all available commands.

The create-sheet feature adds a new sheet (tab) to a Google Sheets spreadsheet.

Used API endpoint: https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets/batchUpdate

The feature accepts the following parameters:
- `sheet`: The name of the new sheet.
- `alias` (optional): The spreadsheet alias if you have multiple spreadsheets configured.

The deprecated name `sheetName` and a plain string message (`sendTo(..., 'createSheet', 'name')`) are still accepted.

**Callback result:** `'Message received'` on success, or `{ error: string }` on failure.

## Blockly

![Blockly](../img/blockly-create-sheet.png)

The Blockly block is a container block. The name can be a text block, a variable or any other expression that returns text.

### Error Handling

You can add an error handler using the gear icon (mutator, drag & drop). Statements in the error handler are only executed if an error occurs while creating the sheet.

**Behavior:**
- **Without error handler:** The statements in the block are always executed, regardless of the result.
- **With error handler:**
  - The statements in the block are only executed on success.
  - The statements in the error handler are only executed on error.

The block generates code like this:

```javascript
sendTo('google-spreadsheet.0', 'createSheet', { sheet: sheetName, alias: 'default' }, async function (res) {
    if (res && res.error) {
        // Error handler code
    } else {
        // Success code
    }
});
```

## Javascript

```javascript
sendTo('google-spreadsheet.0', 'createSheet', { sheet: 'nameOfNewSheet' });
```
