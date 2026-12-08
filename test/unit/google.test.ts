import { expect } from 'chai';
import sinon from 'sinon';
import { SpreadsheetUtils } from '../../src/lib/google';

describe('SpreadsheetUtils', () => {
    let config: any;
    let log: any;
    let utils: SpreadsheetUtils;

    beforeEach(() => {
        config = {
            serviceAccountEmail: 'test@example.com',
            privateKey: 'fake-key',
            spreadsheets: [
                { alias: 'main', spreadsheetId: 'id1', isDefault: true },
                { alias: 'other', spreadsheetId: 'id2', isDefault: false },
            ],
        };
        log = { debug: sinon.spy(), error: sinon.spy(), warn: sinon.spy(), info: sinon.spy() };
        utils = new SpreadsheetUtils(config, log);
    });

    it('getSpreadsheetId returns correct id for alias', () => {
        expect(utils.getSpreadsheetId('main')).to.equal('id1');
        expect(utils.getSpreadsheetId('other')).to.equal('id2');
    });

    it('getSpreadsheetId returns default if alias not found', () => {
        expect(utils.getSpreadsheetId(null)).to.equal('id1');
        expect(utils.getSpreadsheetId(undefined as any)).to.equal('id1');
    });

    it('getSpreadsheetId throws if no default', () => {
        config.spreadsheets[0].isDefault = false;
        expect(() => utils.getSpreadsheetId(null)).to.throw();
    });

    it('prepareValues wraps non-array', () => {
        expect(utils['prepareValues']('foo')).to.deep.equal([['foo']]);
    });

    it('prepareValues wraps array', () => {
        expect(utils['prepareValues']([1, 2])).to.deep.equal([[1, 2]]);
    });

    it('formatPrivateKey replaces \\n', () => {
        expect(utils['formatPrivateKey']('a\\nb')).to.equal('a\nb');
    });

    it('formatPrivateKey returns undefined for empty', () => {
        expect(utils['formatPrivateKey']('')).to.be.undefined;
    });

    describe('API operations with mocked googleapis', () => {
        let sheetsStub: any;
        let initStub: sinon.SinonStub;

        beforeEach(() => {
            // Mock für die Google Sheets API
            sheetsStub = {
                spreadsheets: {
                    values: {
                        append: sinon.stub().resolves({}),
                        get: sinon.stub().resolves({ data: { values: [['test']] } }),
                        update: sinon.stub().resolves({}),
                        clear: sinon.stub().resolves({}),
                        batchUpdate: sinon.stub().resolves({}),
                    },
                    get: sinon.stub().resolves({
                        data: {
                            sheets: [
                                { properties: { sheetId: 123, title: 'Sheet1' } },
                                { properties: { sheetId: 456, title: 'Sheet2' } },
                            ],
                        },
                    }),
                    batchUpdate: sinon.stub().resolves({}),
                },
            };
            initStub = sinon.stub(utils, 'init' as any).returns(sheetsStub);
        });

        afterEach(() => {
            initStub.restore();
        });

        describe('upload', () => {
            it('should create the file in the given Drive folder', async () => {
                const create = sinon.stub().resolves({ data: { id: 'file1' } });
                const driveStub = sinon.stub(utils['client'], 'getDriveClient').returns({ files: { create } });
                const body = {};
                await utils.upload('report.csv', 'folder123', body);
                const args = create.firstCall.args[0];
                expect(args.requestBody).to.deep.equal({ parents: ['folder123'], name: 'report.csv' });
                expect(args.media.body).to.equal(body);
                expect(args.supportsAllDrives).to.be.true;
                driveStub.restore();
            });
        });

        describe('append', () => {
            it('should call API with correct parameters', async () => {
                await utils.append('Sheet1', ['data1', 'data2'], 'main');

                expect(sheetsStub.spreadsheets.values.append.calledOnce).to.be.true;
                const args = sheetsStub.spreadsheets.values.append.firstCall.args[0];
                expect(args.range).to.equal('Sheet1');
                expect(args.spreadsheetId).to.equal('id1');
                expect(args.valueInputOption).to.equal('USER_ENTERED');
                expect(args.requestBody.values).to.deep.equal([['data1', 'data2']]);
            });

            it('should use default spreadsheet when alias is null', async () => {
                await utils.append('Sheet1', ['data'], null);

                const args = sheetsStub.spreadsheets.values.append.firstCall.args[0];
                expect(args.spreadsheetId).to.equal('id1');
            });
        });

        describe('deleteRows', () => {
            it('should delete rows with correct parameters', async () => {
                await utils.deleteRows('Sheet1', 2, 5, 'main');

                expect(sheetsStub.spreadsheets.get.calledOnce).to.be.true;
            });
        });

        describe('createSheet', () => {
            it('should create sheet with title', async () => {
                await utils.createSheet('NewSheet', 'main');

                expect(sheetsStub.spreadsheets.batchUpdate.calledOnce).to.be.true;
                const args = sheetsStub.spreadsheets.batchUpdate.firstCall.args[0];
                expect(args.requestBody.requests[0].addSheet.properties.title).to.equal('NewSheet');
            });
        });

        describe('deleteSheet', () => {
            it('should delete sheet by title', async () => {
                await utils.deleteSheet('Sheet1', 'main');

                expect(sheetsStub.spreadsheets.get.calledOnce).to.be.true;
            });
        });

        describe('deleteSheets', () => {
            it('should delete multiple sheets', async () => {
                await utils.deleteSheets(['Sheet1', 'Sheet2'], 'main');

                expect(sheetsStub.spreadsheets.get.calledOnce).to.be.true;
            });
        });

        describe('duplicateSheet', () => {
            it('should duplicate sheet with correct parameters', async () => {
                await utils.duplicateSheet('Sheet1', 'Sheet1Copy', 1, 'main');

                expect(sheetsStub.spreadsheets.get.calledOnce).to.be.true;
            });
        });

        describe('writeCell', () => {
            it('should write single cell', async () => {
                await utils.writeCell('Sheet1', 'A1', 'testValue', 'main');

                expect(sheetsStub.spreadsheets.values.batchUpdate.calledOnce).to.be.true;
                const args = sheetsStub.spreadsheets.values.batchUpdate.firstCall.args[0];
                expect(args.requestBody.data[0].range).to.equal('Sheet1!A1');
                expect(args.requestBody.data[0].values).to.deep.equal([['testValue']]);
            });

            it('should handle quoted cell references', async () => {
                await utils.writeCell('Sheet1', "'A1'", 'testValue', 'main');

                const args = sheetsStub.spreadsheets.values.batchUpdate.firstCall.args[0];
                expect(args.requestBody.data[0].range).to.equal('Sheet1!A1');
            });
        });

        describe('writeCells', () => {
            it('should write multiple cells', async () => {
                const cells = [
                    { sheet: 'Sheet1', cell: 'A1', data: 'value1' },
                    { sheet: 'Sheet1', cell: 'B2', data: 'value2' },
                    { sheet: 'Sheet2', cell: 'C3', data: 'value3' },
                ];
                await utils.writeCells(cells, 'main');

                expect(sheetsStub.spreadsheets.values.batchUpdate.calledOnce).to.be.true;
                const args = sheetsStub.spreadsheets.values.batchUpdate.firstCall.args[0];
                expect(args.requestBody.data).to.have.lengthOf(3);
                expect(args.requestBody.data[0].range).to.equal('Sheet1!A1');
                expect(args.requestBody.data[1].range).to.equal('Sheet1!B2');
                expect(args.requestBody.data[2].range).to.equal('Sheet2!C3');
            });
        });

        describe('readCell', () => {
            it('should read cell value', async () => {
                const result = await utils.readCell('Sheet1', 'A1', 'main');

                expect(sheetsStub.spreadsheets.values.get.calledOnce).to.be.true;
                expect(result).to.equal('test');
            });

            it('should handle quoted cell references', async () => {
                await utils.readCell('Sheet1', "'A1'", 'main');

                const args = sheetsStub.spreadsheets.values.get.firstCall.args[0];
                expect(args.range).to.equal('Sheet1!A1');
            });

            it('should reject when no data found', async () => {
                sheetsStub.spreadsheets.values.get.resolves({ data: { values: [] } });

                try {
                    await utils.readCell('Sheet1', 'A1', 'main');
                    expect.fail('Should have thrown an error');
                } catch (error: any) {
                    expect(error.message).to.equal('No data found');
                }
            });
        });

        describe('range operations', () => {
            it('should read a range', async () => {
                const result = await utils.readRange('Sheet1', 'A1:B2', 'main');

                expect(sheetsStub.spreadsheets.values.get.calledOnce).to.be.true;
                const args = sheetsStub.spreadsheets.values.get.firstCall.args[0];
                expect(args.range).to.equal('Sheet1!A1:B2');
                expect(args.spreadsheetId).to.equal('id1');
                expect(result).to.deep.equal([['test']]);
            });

            it('should write a range', async () => {
                await utils.writeRange(
                    'Sheet1',
                    'A1:B2',
                    [
                        ['a', 'b'],
                        ['c', 'd'],
                    ],
                    'main',
                );

                expect(sheetsStub.spreadsheets.values.update.calledOnce).to.be.true;
                const args = sheetsStub.spreadsheets.values.update.firstCall.args[0];
                expect(args.range).to.equal('Sheet1!A1:B2');
                expect(args.valueInputOption).to.equal('USER_ENTERED');
                expect(args.requestBody.values).to.deep.equal([
                    ['a', 'b'],
                    ['c', 'd'],
                ]);
            });

            it('should clear a range', async () => {
                await utils.clearRange('Sheet1', 'A1:B2', 'main');

                expect(sheetsStub.spreadsheets.values.clear.calledOnce).to.be.true;
                const args = sheetsStub.spreadsheets.values.clear.firstCall.args[0];
                expect(args.range).to.equal('Sheet1!A1:B2');
                expect(args.spreadsheetId).to.equal('id1');
            });
        });

        describe('format operations', () => {
            it('should set cell format for a range', async () => {
                await utils.setCellFormat(
                    'Sheet1',
                    'A1:B2',
                    { backgroundColor: { red: 1, green: 0, blue: 0 }, textFormat: { bold: true } },
                    'main',
                );

                expect(sheetsStub.spreadsheets.batchUpdate.calledOnce).to.be.true;
                const args = sheetsStub.spreadsheets.batchUpdate.firstCall.args[0];
                expect(args.requestBody.requests[0].repeatCell).to.exist;
                expect(args.requestBody.requests[0].repeatCell.range.startRowIndex).to.equal(0);
                expect(args.requestBody.requests[0].repeatCell.range.endRowIndex).to.equal(2);
            });
        });

        describe('chart operations', () => {
            it('should create a chart', async () => {
                await utils.createChart(
                    'Sheet1',
                    {
                        title: 'Temperature',
                        chartType: 'line',
                        range: 'A1:C3',
                        position: { row: 1, column: 4, width: 400, height: 250 },
                    },
                    'main',
                );

                expect(sheetsStub.spreadsheets.batchUpdate.calledOnce).to.be.true;
                const args = sheetsStub.spreadsheets.batchUpdate.firstCall.args[0];
                expect(args.requestBody.requests[0].addChart).to.exist;
                expect(args.requestBody.requests[0].addChart.chart.spec.title).to.equal('Temperature');
                const position = args.requestBody.requests[0].addChart.chart.position;
                expect(position.overlayPosition.widthPixels).to.equal(400);
                expect(position.overlayPosition.heightPixels).to.equal(250);
                expect(position).not.to.have.property('size');

                const chart = args.requestBody.requests[0].addChart.chart.spec.basicChart;
                expect(chart.domains[0].domain.sourceRange.sources[0]).to.include({
                    startRowIndex: 0,
                    endRowIndex: 3,
                    startColumnIndex: 0,
                    endColumnIndex: 1,
                });
                expect(chart.series).to.have.length(2);
                expect(
                    chart.series.map((item: any) => {
                        const { startRowIndex, endRowIndex, startColumnIndex, endColumnIndex } =
                            item.series.sourceRange.sources[0];
                        return [startRowIndex, endRowIndex, startColumnIndex, endColumnIndex];
                    }),
                ).to.deep.equal([
                    [0, 3, 1, 2],
                    [0, 3, 2, 3],
                ]);
            });

            it('should update an existing chart', async () => {
                await utils.updateChart(
                    'Sheet1',
                    0,
                    { title: 'Updated Temperature', range: 'A1:B5', chartType: 'bar' },
                    'main',
                );

                expect(sheetsStub.spreadsheets.batchUpdate.calledOnce).to.be.true;
                const args = sheetsStub.spreadsheets.batchUpdate.firstCall.args[0];
                expect(args.requestBody.requests[0].updateChartSpec).to.exist;
                expect(args.requestBody.requests[0].updateChartSpec.chartId).to.equal(0);
            });
        });

        describe('getLastRow', () => {
            it('should return the number of the last non-empty row', async () => {
                sheetsStub.spreadsheets.values.get.resolves({ data: { values: [['row1'], ['row2'], ['row3']] } });

                const result = await utils.getLastRow('Sheet1', 'main');

                expect(sheetsStub.spreadsheets.values.get.calledOnce).to.be.true;
                const args = sheetsStub.spreadsheets.values.get.firstCall.args[0];
                expect(args.range).to.equal('Sheet1');
                expect(args.spreadsheetId).to.equal('id1');
                expect(result).to.equal(3);
            });

            it('should return 0 for an empty sheet', async () => {
                sheetsStub.spreadsheets.values.get.resolves({ data: {} });

                const result = await utils.getLastRow('Sheet1', null);

                expect(result).to.equal(0);
            });
        });
    });
});
