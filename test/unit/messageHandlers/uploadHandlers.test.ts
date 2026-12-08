import { expect } from 'chai';
import sinon from 'sinon';
import { handleUpload } from '../../../src/lib/messageHandlers/uploadHandlers';

describe('uploadHandlers', () => {
    let spreadsheet: any;
    let log: any;
    let obj: any;

    beforeEach(() => {
        spreadsheet = {
            upload: sinon.stub().resolves('uploadResult'),
        };
        log = { debug: sinon.spy(), error: sinon.spy(), warn: sinon.spy(), info: sinon.spy() };
        obj = { message: {}, from: 'test', callback: sinon.spy() };
    });

    it('handleUpload calls spreadsheet.upload', async () => {
        obj.message = { target: 'targetFile', parentFolder: 'parent', source: 'sourceFile' };
        // fs.createReadStream wird im Handler verwendet, daher mocken
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const fs = require('fs');
        const streamStub = {};
        sinon.stub(fs, 'createReadStream').returns(streamStub);
        sinon.stub(fs, 'statSync').returns({ isFile: () => true });
        spreadsheet.upload = sinon.stub().resolves('uploadResult');
        const result = await handleUpload(spreadsheet, log, obj);
        expect(spreadsheet.upload.calledWith('targetFile', 'parent', streamStub)).to.be.true;
        expect(result).to.equal('uploadResult');
        fs.createReadStream.restore();
        fs.statSync.restore();
    });

    it('handleUpload rejects a missing source file without calling upload', async () => {
        obj.message = { target: 'targetFile', parentFolder: 'parent', source: '/does/not/exist.csv' };
        try {
            await handleUpload(spreadsheet, log, obj);
            expect.fail('should have rejected');
        } catch (e: any) {
            expect(e.message).to.equal('Source file for upload not found: /does/not/exist.csv');
        }
        expect(spreadsheet.upload.called).to.be.false;
    });

    it('handleUpload rejects missing parameters', async () => {
        obj.message = { target: 'targetFile' };
        try {
            await handleUpload(spreadsheet, log, obj);
            expect.fail('should have rejected');
        } catch (e: any) {
            expect(e.message).to.equal('Missing parameters for upload');
        }
    });
});
