import { expect } from 'chai';
import sinon from 'sinon';
import { google } from 'googleapis';
import { GoogleClient } from '../../src/lib/googleClient';

describe('GoogleClient', () => {
    const config: any = {
        serviceAccountEmail: 'test@example.com',
        privateKey: 'fake-key',
        spreadsheets: [{ alias: 'main', spreadsheetId: 'id1', isDefault: true }],
    };
    const log: any = { debug: () => {}, error: () => {}, warn: () => {}, info: () => {} };

    afterEach(() => sinon.restore());

    it('requests the spreadsheets scope for the Sheets client', () => {
        const authStub = sinon.stub(google.auth, 'GoogleAuth').returns({} as any);
        sinon.stub(google, 'sheets').returns({} as any);
        new GoogleClient(config, log).getSheetsClient();
        expect(authStub.firstCall.args[0].scopes).to.deep.equal(['https://www.googleapis.com/auth/spreadsheets']);
    });

    it('requests a Drive scope for the Drive client used by upload', () => {
        const authStub = sinon.stub(google.auth, 'GoogleAuth').returns({} as any);
        sinon.stub(google, 'drive').returns({} as any);
        new GoogleClient(config, log).getDriveClient();
        expect(authStub.firstCall.args[0].scopes).to.deep.equal(['https://www.googleapis.com/auth/drive']);
    });
});
