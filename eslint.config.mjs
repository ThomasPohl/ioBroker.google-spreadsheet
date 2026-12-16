// ioBroker eslint template configuration file for js and ts files
// Please note that esm or react based modules need additional modules loaded.
import { registerHooks } from 'node:module';

// TypeScript 7 ships no JavaScript API yet, so typescript-eslint cannot load it.
// Until typescript-eslint supports TypeScript 7, resolve its `typescript` imports to the
// TypeScript 6 API package that Microsoft publishes for side-by-side use.
registerHooks({
    resolve(specifier, context, nextResolve) {
        if (specifier === 'typescript' || specifier.startsWith('typescript/')) {
            specifier = specifier.replace(/^typescript/, '@typescript/typescript6');
        }
        return nextResolve(specifier, context);
    },
});

const { default: config } = await import('@iobroker/eslint-config');

export default [
    ...config,

    {
        // specify files to exclude from linting here
        ignores: [
            '.dev-server/',
            '.vscode/',
            '*.test.js', 
            'test/**/*.js', 
            '*.config.mjs', 
            'build', 
            'admin/build', 
            'admin/words.js',
            'admin/admin.d.ts',
            '**/adapter-config.d.ts'     
        ] 
    },

    {
        // you may disable some 'jsdoc' warnings - but using jsdoc is highly recommended
        // as this improves maintainability. jsdoc warnings will not block buiuld process.
        rules: {
            // 'jsdoc/require-jsdoc': 'off',
        },
    },
    
];
