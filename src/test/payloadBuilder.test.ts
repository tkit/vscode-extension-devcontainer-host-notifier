import * as assert from 'assert';
import { PayloadBuilder } from '../payloadBuilder';

suite('PayloadBuilder Test Suite', () => {
    const builder = new PayloadBuilder();
    const defaultConfig = { defaultTitle: null, enableSound: true };
    const workspace = 'Test Workspace';

    test('Should return null for empty content', () => {
        const result = builder.build('', defaultConfig, workspace);
        assert.strictEqual(result, null);
    });

    test('Should return null for invalid JSON', () => {
        const result = builder.build('{ invalid json', defaultConfig, workspace);
        assert.strictEqual(result, null);
    });

    test('Title Precedence: JSON > Config > Workspace', () => {
        // 1. JSON Title takes precedence
        let content = JSON.stringify({ message: 'done', title: 'Json Title' });
        let result = builder.build(content, { ...defaultConfig, defaultTitle: 'Config Title' }, workspace);
        assert.strictEqual(result?.title, 'Json Title');

        // 2. Config Title used if JSON title missing
        content = JSON.stringify({ message: 'done' });
        result = builder.build(content, { ...defaultConfig, defaultTitle: 'Config Title' }, workspace);
        assert.strictEqual(result?.title, 'Config Title');

        // 3. Workspace Name used if neither present
        content = JSON.stringify({ message: 'done' });
        result = builder.build(content, defaultConfig, workspace);
        assert.strictEqual(result?.title, 'Test Workspace');
    });

    test('Sound Logic: Global Disable overrides everything', () => {
        const content = JSON.stringify({ message: 'done', sound: true });
        const result = builder.build(content, { defaultTitle: null, enableSound: false }, workspace);
        assert.strictEqual(result?.sound, false, 'Should be false when global setting is disabled');
    });

    test('Sound Logic: Respects JSON if global enabled', () => {
        // JSON explicitly false
        let content = JSON.stringify({ message: 'done', sound: false });
        let result = builder.build(content, defaultConfig, workspace);
        assert.strictEqual(result?.sound, false);

        // JSON explicitly true
        content = JSON.stringify({ message: 'done', sound: true });
        result = builder.build(content, defaultConfig, workspace);
        assert.strictEqual(result?.sound, true);

        // Default to true
        content = JSON.stringify({ message: 'done' });
        result = builder.build(content, defaultConfig, workspace);
        assert.strictEqual(result?.sound, true);
    });
});
