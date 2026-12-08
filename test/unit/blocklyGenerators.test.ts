import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Script, createContext } from 'node:vm';
import { expect } from 'chai';
import sinon from 'sinon';
import { COMMAND_REGISTRY } from '../../src/lib/commandRegistry';

declare const describe: (description: string, suite: () => void) => void;
declare const it: (description: string, test: () => void | Promise<void>) => void;

const defaultInputCode: Record<string, string> = {
    SHEET_NAME: "'Sheet1'",
    CELL: "'A1'",
    DATA: "'value'",
    RANGE: "'A1:B2'",
    VALUES: "[['a', 'b']]",
    START_ROW: '1',
    END_ROW: '2',
    SHEET_NAMES: "['Sheet1']",
    NEW_SHEET_NAME: "'Copy'",
    NEW_POSITION: '1',
    TITLE: "'Temperature'",
    TYPE: "'line'",
    CHART_ID: '1',
    FORMAT: '({ backgroundColor: { red: 1, green: 0, blue: 0 } })',
};
let inputCode: Record<string, string> = { ...defaultInputCode };

function createBlocklyContext(): ReturnType<typeof createContext> {
    const Blockly = {
        Words: {} as Record<string, unknown>,
        CustomBlocks: [] as string[],
        GoogleSheets: { blocks: {} as Record<string, string>, HUE: 'green' },
        Blocks: {} as Record<string, any>,
        JavaScript: {
            forBlock: {} as Record<string, (block: any) => string | [string, number]>,
            ORDER_ATOMIC: 0,
            valueToCode: (_block: unknown, input: string): string => inputCode[input] ?? "'value'",
            statementToCode: (_block: unknown, input: string): string =>
                input === 'CELLS'
                    ? "{ sheet: 'Sheet1', cell: 'A1', value: 'value' },\n"
                    : 'await Promise.resolve();\nawait Promise.resolve();\n',
        },
        FieldDropdown: class {},
        FieldTextInput: class {},
        icons: { MutatorIcon: class {} },
        Translate: (key: string): string => key,
    };
    const context = createContext({
        Blockly,
        console: { log: () => {}, error: () => {} },
        document: { createElement: () => ({}), body: { appendChild: () => {} } },
        window: {},
    });

    const adminPath = resolve(__dirname, '../../admin');
    new Script(readFileSync(join(adminPath, 'blockly.js'), 'utf8')).runInContext(context);
    for (const filename of readdirSync(join(adminPath, 'blocks'))
        .filter(name => name.endsWith('.js'))
        .sort()) {
        new Script(readFileSync(join(adminPath, 'blocks', filename), 'utf8'), { filename }).runInContext(context);
    }

    return context;
}

function initializeBlock(blockDefinition: any): boolean {
    let hasOutput = false;
    const input = {
        appendField: () => input,
        setCheck: () => input,
    };
    const block = {
        appendDummyInput: () => input,
        appendValueInput: () => input,
        appendStatementInput: () => input,
        setInputsInline: () => {},
        setPreviousStatement: () => {},
        setNextStatement: () => {},
        setOutput: (output: boolean) => {
            hasOutput = output;
        },
        setColour: () => {},
        setTooltip: () => {},
        setHelpUrl: () => {},
        setMutator: () => {},
        getInput: () => null,
    };
    blockDefinition.init.call(block);
    return hasOutput;
}

describe('Blockly code generators', () => {
    const context = createBlocklyContext();
    const Blockly = (context as any).Blockly;
    const generators: [string, (block: any) => string | [string, number]][] = Object.entries(
        Blockly.JavaScript.forBlock,
    );

    expect(generators.length).to.be.greaterThan(0);

    for (const [type, generator] of generators) {
        it(`generates compilable JavaScript for ${type}`, () => {
            const definition = Blockly.Blocks[type];
            expect(definition, `Missing Blockly definition for ${type}`).to.exist;
            const hasOutput = initializeBlock(definition);
            const block = {
                getFieldValue: (field: string): string =>
                    field === 'INSTANCE' ? '.1|test' : '{"backgroundColor":{"red":1}}',
                getInput: () => null,
            };
            const generated = generator(block);
            const code = Array.isArray(generated) ? generated[0] : generated;
            const isCellEntry = type === 'google-spreadsheet.addCell';
            const source = hasOutput || isCellEntry ? `(${code.replace(/,\s*$/, '')});` : code;

            expect(code, `Generator ${type} returned no code`).to.be.a('string').and.not.empty;
            const asyncScript = `(async function () {\n${source}\n})();`;
            expect(() => new Script(asyncScript, { filename: `${type}.js` })).not.to.throw();
        });
    }

    it('provides nested list shadows and generates an array payload for writeRange', () => {
        const toolboxBlock = Blockly.GoogleSheets.blocks['google-spreadsheet.writeRange'];
        expect(toolboxBlock).to.include('<value name="VALUES">');
        expect(toolboxBlock.match(/<shadow type="lists_create_with">/g) ?? []).to.have.length(3);
        expect(toolboxBlock).not.to.include('<shadow type="text"><field name="TEXT">[[');

        const generated = Blockly.JavaScript.forBlock['google-spreadsheet.writeRange']({
            getFieldValue: (field: string): string => (field === 'INSTANCE' ? '.1|test' : ''),
        });
        expect(generated).to.include("values:[['a', 'b']]");
    });
    describe('generated sendTo payloads', () => {
        type SendToCall = { target: string; command: string; payload: Record<string, any> };

        const instanceBlock = {
            getFieldValue: (field: string): string =>
                field === 'INSTANCE' ? '.1|test' : '{"backgroundColor":{"red":1}}',
            getInput: () => null,
        };

        /**
         * Runs the code a generator produces with a mocked `sendTo` and returns every call it made.
         * The payload goes through JSON like a real ioBroker message.
         *
         * @param type Block type to generate code for.
         * @param inputs Overrides for the code of value inputs.
         * @param vars Variables visible to the generated code.
         */
        async function runGenerator(
            type: string,
            inputs: Record<string, string> = {},
            vars: Record<string, any> = {},
        ): Promise<SendToCall[]> {
            inputCode = { ...defaultInputCode, ...inputs };
            try {
                const definition = Blockly.Blocks[type];
                const hasOutput = initializeBlock(definition);
                const generated = Blockly.JavaScript.forBlock[type](instanceBlock);
                const code = Array.isArray(generated) ? generated[0] : generated;
                const calls: SendToCall[] = [];
                const sandbox = createContext({
                    ...vars,
                    console: { log: () => {}, error: () => {} },
                    sendTo: (target: string, command: string, payload: unknown, callback?: (res: any) => void) => {
                        calls.push({ target, command, payload: JSON.parse(JSON.stringify(payload)) });
                        if (callback) {
                            callback(command === 'readRange' ? [['a']] : 'Message received');
                        }
                    },
                });
                const body = hasOutput ? `return (${code});` : code;
                await new Script(`(async function () {\n${body}\n})()`).runInContext(sandbox);
                return calls;
            } finally {
                inputCode = { ...defaultInputCode };
            }
        }

        function spreadsheetStub(): Record<string, sinon.SinonStub> {
            const stubs: Record<string, sinon.SinonStub> = {};
            return new Proxy(stubs, {
                get: (target, prop: string) => (target[prop] ??= sinon.stub().resolves(undefined)),
            });
        }

        const log: any = { debug: () => {}, info: () => {}, warn: () => {}, error: () => {} };

        const expectedPayloads: Record<string, [string, Record<string, any>]> = {
            'google-spreadsheet.append': ['append', { sheet: 'Sheet1', alias: 'test', values: 'value' }],
            'google-spreadsheet.clearRange': ['clearRange', { sheet: 'Sheet1', range: 'A1:B2', alias: 'test' }],
            'google-spreadsheet.createChart': [
                'createChart',
                { sheet: 'Sheet1', chart: { title: 'Temperature', chartType: 'line', range: 'A1:B2' }, alias: 'test' },
            ],
            'google-spreadsheet.createSheet': ['createSheet', { sheet: 'Sheet1', alias: 'test' }],
            'google-spreadsheet.deleteRows': ['deleteRows', { sheet: 'Sheet1', alias: 'test', start: 1, end: 2 }],
            'google-spreadsheet.deleteSheet': ['deleteSheet', { sheet: 'Sheet1', alias: 'test' }],
            'google-spreadsheet.deleteSheets': ['deleteSheets', { sheets: ['Sheet1'], alias: 'test' }],
            'google-spreadsheet.duplicateSheet': [
                'duplicateSheet',
                { source: 'Sheet1', target: 'Copy', index: 1, alias: 'test' },
            ],
            'google-spreadsheet.getLastRow': ['getLastRow', { sheet: 'Sheet1', alias: 'test' }],
            'google-spreadsheet.read': ['readCell', { sheet: 'Sheet1', cell: 'A1', alias: 'test' }],
            'google-spreadsheet.readRange': ['readRange', { sheet: 'Sheet1', range: 'A1:B2', alias: 'test' }],
            'google-spreadsheet.setCellFormat': [
                'setCellFormat',
                {
                    sheet: 'Sheet1',
                    range: 'A1:B2',
                    format: { backgroundColor: { red: 1, green: 0, blue: 0 } },
                    alias: 'test',
                },
            ],
            'google-spreadsheet.updateChart': [
                'updateChart',
                {
                    sheet: 'Sheet1',
                    chartId: 1,
                    chart: { title: 'Temperature', chartType: 'line', range: 'A1:B2' },
                    alias: 'test',
                },
            ],
            'google-spreadsheet.writeCell': [
                'writeCell',
                { sheet: 'Sheet1', cell: 'A1', value: 'value', alias: 'test' },
            ],
            'google-spreadsheet.writeCells': [
                'writeCells',
                { cells: [{ sheet: 'Sheet1', cell: 'A1', value: 'value' }], alias: 'test' },
            ],
            'google-spreadsheet.writeRange': [
                'writeRange',
                { sheet: 'Sheet1', range: 'A1:B2', values: [['a', 'b']], alias: 'test' },
            ],
        };

        it('covers every block that calls sendTo', () => {
            const blockTypes = generators
                .map(([type]) => type)
                .filter(type => !['google-spreadsheet.addCell', 'google-spreadsheet.formatObject'].includes(type));
            expect(Object.keys(expectedPayloads).sort()).to.deep.equal(blockTypes.sort());
        });

        for (const [type, [command, payload]] of Object.entries(expectedPayloads)) {
            it(`${type} sends the documented payload and the handler accepts it`, async () => {
                const calls = await runGenerator(type);
                expect(calls).to.have.length(1);
                expect(calls[0].target).to.equal('google-spreadsheet.1');
                expect(calls[0].command).to.equal(command);
                expect(calls[0].payload).to.deep.equal(payload);

                const handler = COMMAND_REGISTRY[command as keyof typeof COMMAND_REGISTRY].handler as any;
                await handler(spreadsheetStub(), log, { command, message: calls[0].payload });
            });
        }

        it('deleteRows forwards start and end to SpreadsheetUtils.deleteRows', async () => {
            const calls = await runGenerator('google-spreadsheet.deleteRows', { START_ROW: '3', END_ROW: '7' });
            const spreadsheet = spreadsheetStub();
            await COMMAND_REGISTRY.deleteRows.handler(spreadsheet as any, log, { message: calls[0].payload });
            expect(spreadsheet.deleteRows.calledWith('Sheet1', 3, 7, 'test')).to.be.true;
        });

        it('deleteSheets forwards the list to SpreadsheetUtils.deleteSheets', async () => {
            const calls = await runGenerator('google-spreadsheet.deleteSheets', { SHEET_NAMES: "['A', 'B']" });
            const spreadsheet = spreadsheetStub();
            await COMMAND_REGISTRY.deleteSheets.handler(spreadsheet as any, log, { message: calls[0].payload });
            expect(spreadsheet.deleteSheets.calledWith(['A', 'B'], 'test')).to.be.true;
        });

        it('createSheet uses the value of a variable as sheet name', async () => {
            const calls = await runGenerator(
                'google-spreadsheet.createSheet',
                { SHEET_NAME: 'meinName' },
                { meinName: 'Report 2026' },
            );
            expect(calls[0].payload.sheet).to.equal('Report 2026');
        });

        it('createSheet keeps names with quotes intact', async () => {
            const calls = await runGenerator('google-spreadsheet.createSheet', { SHEET_NAME: `'Say "hi"'` });
            expect(calls[0].payload.sheet).to.equal('Say "hi"');
        });

        it('createSheet uses the value of an expression as sheet name', async () => {
            const calls = await runGenerator('google-spreadsheet.createSheet', { SHEET_NAME: "('Log ' + 2026)" });
            expect(calls[0].payload.sheet).to.equal('Log 2026');
        });
    });
});
