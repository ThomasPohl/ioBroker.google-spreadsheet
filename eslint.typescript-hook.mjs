// TypeScript 7 ships no JavaScript API yet, so typescript-eslint cannot load it.
// Until typescript-eslint supports TypeScript 7, resolve its `typescript` imports to the
// TypeScript 6 API package that Microsoft publishes for side-by-side use.
// This module must be imported before '@iobroker/eslint-config'.
import { registerHooks } from 'node:module';

registerHooks({
    resolve(specifier, context, nextResolve) {
        if (specifier === 'typescript' || specifier.startsWith('typescript/')) {
            specifier = specifier.replace(/^typescript/, '@typescript/typescript6');
        }
        return nextResolve(specifier, context);
    },
});
