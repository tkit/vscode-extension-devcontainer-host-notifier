import * as vscode from 'vscode';
import { NotificationService } from './notificationService';
import { PayloadBuilder } from './payloadBuilder';

export function activate(context: vscode.ExtensionContext) {
    // Output Channel for logs
    const outputChannel = vscode.window.createOutputChannel("Host Notifier");
    context.subscriptions.push(outputChannel);

    const notificationService = new NotificationService(context.extensionPath, outputChannel);

    // Configuration Helper
    const getConfig = () => vscode.workspace.getConfiguration('hostNotifier');

    // Watcher Management
    let currentWatcherDisposable: vscode.Disposable | undefined;

    // Debounce logic
    let debounceTimer: NodeJS.Timeout | undefined;

    const payloadBuilder = new PayloadBuilder();

    // Helper to read file with retry logic to avoid race conditions (locks)
    const readFileWithRetry = async (uri: vscode.Uri, attempts: number = 3, delay: number = 100): Promise<string> => {
        for (let i = 0; i < attempts; i++) {
            try {
                const data = await vscode.workspace.fs.readFile(uri);
                return Buffer.from(data).toString('utf8');
            } catch (e) {
                if (i === attempts - 1) {
                    throw e; // Final attempt failed
                }
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
        throw new Error('Unreachable');
    };

    const handleFileChange = (uri: vscode.Uri) => {
        const config = getConfig();
        const debounceInterval = config.get<number>('debounceInterval', 200);

        // Clear previous timer if exists (Debounce behavior)
        if (debounceTimer) {
            clearTimeout(debounceTimer);
        }

        // Set new timer
        debounceTimer = setTimeout(async () => {
            try {
                const content = await readFileWithRetry(uri);

                const notificationConfig = {
                    defaultTitle: config.get<string | null>('defaultTitle', null),
                    enableSound: config.get<boolean>('enableSound', true)
                };
                const workspaceName = vscode.workspace.name || 'Dev Container';

                const options = payloadBuilder.build(content, notificationConfig, workspaceName);

                if (options) {
                    await notificationService.notify(options);
                    outputChannel.appendLine(`Notification triggered from ${uri.fsPath}`);
                }
            } catch (e: any) {
                outputChannel.appendLine(`Error processing host-notifier.json: ${e.message}`);
            }
        }, debounceInterval);
    };

    const setupWatcher = () => {
        if (currentWatcherDisposable) {
            currentWatcherDisposable.dispose();
            currentWatcherDisposable = undefined;
        }

        const config = getConfig();
        if (!config.get<boolean>('enable', false)) {
            outputChannel.appendLine('Host Notifier is disabled. Watcher not started.');
            return;
        }

        const watchPath = config.get<string>('watchPath', '.devcontainer/host-notifier.json');

        let watcher: vscode.FileSystemWatcher;
        if (vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0) {
            const root = vscode.workspace.workspaceFolders[0];
            watcher = vscode.workspace.createFileSystemWatcher(
                new vscode.RelativePattern(root, watchPath)
            );
        } else {
            watcher = vscode.workspace.createFileSystemWatcher(`**/${watchPath}`);
        }

        currentWatcherDisposable = vscode.Disposable.from(
            watcher,
            watcher.onDidChange(handleFileChange),
            watcher.onDidCreate(handleFileChange)
        );
        outputChannel.appendLine(`Watcher setup for: ${watchPath}`);
    };

    // Initial setup
    setupWatcher();

    // Listen for configuration changes
    context.subscriptions.push(vscode.workspace.onDidChangeConfiguration(e => {
        if (e.affectsConfiguration('hostNotifier.watchPath') || e.affectsConfiguration('hostNotifier.enable')) {
            setupWatcher();
        }
    }));

    // Ensure disposal on deactivation
    context.subscriptions.push(new vscode.Disposable(() => {
        currentWatcherDisposable?.dispose();
    }));
}

export function deactivate() { }
