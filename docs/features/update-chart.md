# Update Chart

➡️ See the [sendTo API documentation](../sendTo-API.md) for general usage and all available commands.

The update chart feature replaces the data range, type and labels of an existing chart.

Used API endpoint: https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets/batchUpdate (`updateChartSpec` request)

The feature accepts the following parameters:
- `sheet`: The name of the sheet that contains the data range.
- `chartId`: The numeric ID of the chart to update (see below). The deprecated name `id` is still accepted.
- `chart`: The new chart configuration with the same fields as in [Create Chart](create-chart.md): `range` (required), `title`, `chartType`, `xAxis`, `yAxis` and `legendPosition`.
- `alias` (optional): The spreadsheet alias if you have multiple spreadsheets configured.

The whole chart specification is replaced, so fields you leave out go back to their defaults (for example the title becomes `Chart`). `position` is ignored: an update does not move or resize the chart.

**Callback result:** `'Message received'` on success, or `{ error: string }` on failure.

## Finding the chart ID

The adapter does not return the ID when it creates a chart, and Google Sheets does not show it in its interface. To find it, open the [`spreadsheets.get` API Explorer](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets/get) while signed in with a Google account that can open the spreadsheet, enter the spreadsheet ID and set `fields` to `sheets(properties.title,charts(chartId,spec.title))`. The response lists every chart with its ID and title.

## Blockly

The block **update chart in [instance] sheet … chart id … title … range … type …** sends `{ sheet, chartId, chart: { title, chartType, range }, alias }` and waits until the adapter has answered before the next block runs.

## Javascript

```javascript
sendTo(
    'google-spreadsheet.0',
    'updateChart',
    {
        sheet: 'Sheet1',
        chartId: 123456789,
        chart: {
            title: 'Monthly Temperature',
            chartType: 'bar',
            range: 'A1:B12',
            xAxis: 'Month',
            yAxis: '°C',
        },
        alias: 'main',
    },
    response => {
        console.log(response);
    },
);
```
