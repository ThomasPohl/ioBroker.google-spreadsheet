"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var help_exports = {};
__export(help_exports, {
  COMMANDS: () => COMMANDS,
  HELP: () => HELP
});
module.exports = __toCommonJS(help_exports);
const COMMANDS = [
  { command: "help", write: false },
  { command: "readCell", write: false },
  { command: "readRange", write: false },
  { command: "getLastRow", write: false },
  { command: "append", write: true },
  { command: "writeCell", write: true },
  { command: "writeCells", write: true },
  { command: "writeRange", write: true },
  { command: "clearRange", write: true },
  { command: "deleteRows", write: true },
  { command: "setCellFormat", write: true },
  { command: "createSheet", write: true },
  { command: "deleteSheet", write: true },
  { command: "deleteSheets", write: true },
  { command: "duplicateSheet", write: true },
  { command: "createChart", write: true },
  { command: "updateChart", write: true },
  { command: "upload", write: true }
];
const HELP = `ioBroker.google-spreadsheet: reads and writes Google Sheets spreadsheets with a service account and
uploads files to Google Drive. The instance settings list the spreadsheets, each with an alias; one is the default.

General (sendTo google-spreadsheet.0):
- Every command takes an object. alias? selects the spreadsheet by its alias; without alias, or with an unknown one,
  the default spreadsheet is used. sheet is the name of the tab inside the spreadsheet.
- cell is one cell in A1 notation without sheet name, e.g. "B3". range is an A1 range, e.g. "A1:C10".
- Rows and columns are counted like in Google Sheets: row 1 is the first row.
- Values are written as USER_ENTERED: Google parses them like typed input (numbers, dates, formulas such as
  "=SUM(A:A)").
- Commands that return nothing answer "Message received". Every error answers {error: "<reason>"}; check it first.

Read commands (no change):
- readCell {sheet, cell, alias?}: the formatted value of the cell as Google shows it, usually a string, e.g. "42".
  An empty cell answers {error: "No data found"}.
- readRange {sheet, range, alias?}: the values as a 2D array of rows, e.g. [["a","b"],["c","d"]]. Empty rows and
  cells at the end are left out; an empty range answers [].
- getLastRow {sheet, alias?}: the number of the last non-empty row; 0 for an empty sheet. Append after it with row + 1.

Write commands (change the spreadsheet):
- append {sheet, values, alias?}: adds a row after the last row with data. values: a single value or an array, one
  cell per entry, e.g. {sheet: "Log", values: ["2026-12-08 10:00", 21.5]}.
- writeCell {sheet, cell, value, alias?}: writes one value into one cell, e.g. {sheet: "Log", cell: "B2", value: 22}.
- writeCells {cells: [{sheet, cell, value}, ...], alias?}: writes several cells in one request, also on different
  sheets. If one entry is invalid, nothing is written.
- writeRange {sheet, range, values, alias?}: writes a 2D array, e.g. {sheet: "Data", range: "A1:B2",
  values: [["Temp", "Hum"], [21, 45]]}. Overwrites the existing values.
- clearRange {sheet, range, alias?}: clears the values of the range; the formatting stays.
- deleteRows {sheet, start, end, alias?}: deletes the rows start to end (numbers, both included), e.g. start: 2,
  end: 4 deletes rows 2, 3 and 4. The rows below move up.
- setCellFormat {sheet, range, format, alias?}: format: {backgroundColor?, textFormat?, horizontalAlignment?,
  verticalAlignment?, numberFormat?}, e.g. {backgroundColor: "#ff0000", textFormat: {bold: true},
  numberFormat: {type: "CURRENCY", pattern: "#,##0.00 \u20AC"}}. Colors as "#rrggbb" or {red, green, blue} from 0 to 1.
- createSheet {sheet, alias?}: adds a new, empty tab.
- deleteSheet {sheet, alias?}: deletes a tab with all its data.
- deleteSheets {sheets: ["name", ...], alias?}: deletes several tabs.
- duplicateSheet {source, target, index, alias?}: copies the tab source as target with formatting and formulas.
  index: 0-based position of the copy, -1 = after the last tab.
- createChart {sheet, chart: {range, title?, chartType?, xAxis?, yAxis?, legendPosition?, position?}, alias?}: adds
  a chart for the data range on the sheet. First row = header, first column = x-axis, every other column = a series.
  chartType: line (default), bar, column, area, scatter or pie. position: {row, column, width, height}, row and
  column 0-based, size in pixels. The answer has no chart ID.
- updateChart {sheet, chartId, chart, alias?}: replaces range, type and labels of an existing chart; fields left
  out go back to their defaults. chartId is a number that the user has to provide.
- upload {source, target, parentFolder}: uploads a file of the ioBroker host (source = path, e.g.
  "/opt/iobroker/backups/report.csv") to a Google Drive folder (parentFolder = folder ID from the folder URL) under
  the name target. No alias. Each call creates a new file. Needs the Drive API and, for a service account, a shared
  drive; "Service Accounts do not have storage quota" means the folder is in a personal My Drive.

States (google-spreadsheet.0.*): info.connection (true when service account, private key and at least one
spreadsheet are configured; it does not check access to Google).

How to talk to the user:
- Ask for the sheet name (and the alias, if the user has several spreadsheets) when it is not clear; read before
  you change data you have not seen, e.g. with readRange or getLastRow.
- writeRange, writeCell(s), clearRange, deleteRows, deleteSheet(s) and updateChart overwrite or delete data without
  undo: do them only on the user's explicit request and name exactly what will be changed.
- On {error} tell the user the reason. "The caller does not have permission" means the spreadsheet or folder is
  not shared with the service account; "Unable to parse range" usually means a wrong sheet name.`;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  COMMANDS,
  HELP
});
//# sourceMappingURL=help.js.map
