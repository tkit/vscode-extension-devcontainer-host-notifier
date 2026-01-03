import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Extension Test Suite', () => {
    vscode.window.showInformationMessage('Start all tests.');

    test('Extension should be present', () => {
        assert.ok(vscode.extensions.getExtension('tkit.host-notifier'));
    });

    test('Extension should activate', async () => {
        const extension = vscode.extensions.getExtension('tkit.host-notifier');
        if (!extension) {
            assert.fail('Extension not found');
        }
        await extension.activate();
        assert.ok(extension.isActive);
    });

    test('Configuration: Enable toggling', async () => {
        const config = vscode.workspace.getConfiguration('hostNotifier');

        // 0. Ensure clean state
        // If previous tests failed, they might have left values.
        // Also check if workspace value exists and clear it.
        await config.update('enable', undefined, vscode.ConfigurationTarget.Workspace);
        await config.update('enable', undefined, vscode.ConfigurationTarget.Global);

        // 1. Default should be false (from package.json)
        const defaultConfig = vscode.workspace.getConfiguration('hostNotifier');
        assert.strictEqual(defaultConfig.get('enable'), false, 'Should be disabled by default');

        // 2. Enable it (Global)
        await defaultConfig.update('enable', true, vscode.ConfigurationTarget.Global);
        const enabledConfig = vscode.workspace.getConfiguration('hostNotifier');
        assert.strictEqual(enabledConfig.get('enable'), true, 'Should be enabled when set to true');

        // 3. Disable it (Global)
        await enabledConfig.update('enable', false, vscode.ConfigurationTarget.Global);
        const disabledConfig = vscode.workspace.getConfiguration('hostNotifier');
        assert.strictEqual(disabledConfig.get('enable'), false, 'Should be disabled when set to false');

        // Cleanup
        await disabledConfig.update('enable', undefined, vscode.ConfigurationTarget.Global);
    });
});
