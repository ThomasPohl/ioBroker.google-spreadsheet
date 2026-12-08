# Upload

➡️ See the [sendTo API documentation](../sendTo-API.md) for general usage and all available commands.

The upload feature copies a file from the ioBroker host to a folder in Google Drive. It is not tied to a spreadsheet, so `alias` is not used.

Used API endpoint: https://developers.google.com/drive/api/reference/rest/v3/files/create

The feature accepts the following parameters:
- `source`: The path of the file on the ioBroker host, for example `/opt/iobroker/backups/report.csv`. The adapter process must be allowed to read it.
- `target`: The file name in Google Drive.
- `parentFolder`: The ID of the Drive folder. It is the last part of the folder URL: `https://drive.google.com/drive/folders/<parentFolder>`.

The file is uploaded as `application/octet-stream`. Each call creates a new file; an existing file with the same name is not replaced.

**Callback result:** `'Message received'` on success, or `{ error: string }` on failure, for example `Source file for upload not found: <path>` if the file does not exist.

## Setup

1. Enable the **Google Drive API** in the same Google Cloud project as the Sheets API.
2. Share the target folder with the email address of the service account and give it the **Editor** role.
3. Service accounts have no storage quota of their own. Uploading into a folder in a personal "My Drive" usually fails with `Service Accounts do not have storage quota`. Use a folder in a **shared drive** (Google Workspace) and add the service account as a member with at least the **Contributor** role.

## Blockly

There is no Blockly block for upload. Use a JavaScript block or a script.

## Javascript

```javascript
sendTo(
    'google-spreadsheet.0',
    'upload',
    {
        source: '/opt/iobroker/backups/report.csv',
        target: 'report.csv',
        parentFolder: '1AbCdEfGhIjKlMnOpQrStUvWxYz',
    },
    response => {
        console.log(response);
    },
);
```
