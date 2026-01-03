import * as notifier from 'node-notifier';
import * as path from 'path';
import * as vscode from 'vscode';
import * as cp from 'child_process';

export interface NotificationOptions {
    message: string;
    title?: string;
    sound?: boolean | string;
    type?: 'info' | 'warn' | 'error';
}

export class NotificationService {
    private extensionPath: string;
    private logger: vscode.OutputChannel;

    constructor(extensionPath: string, logger: vscode.OutputChannel) {
        this.extensionPath = extensionPath;
        this.logger = logger;
    }

    public async notify(options: NotificationOptions): Promise<void> {
        const title = options.title || 'Dev Container';
        const message = options.message;
        const sound = options.sound !== undefined ? options.sound : true;

        // Mac: Use osascript (AppleScript) to avoid permission/signing issues with bundled binaries
        if (process.platform === 'darwin') {

            // Escape double quotes for AppleScript string literal
            const safeMessage = message.replace(/"/g, '\\"');
            const safeTitle = title.replace(/"/g, '\\"');

            let script = `display notification "${safeMessage}" with title "${safeTitle}"`;
            if (sound) {
                const soundName = typeof sound === 'string' ? sound : 'default';
                script += ` sound name "${soundName}"`;
            }

            this.logger.appendLine(`Executing AppleScript: ${script}`);

            return new Promise((resolve) => {
                // Use spawn instead of exec to prevent shell injection
                const child = cp.spawn('osascript', ['-e', script]);

                child.on('error', (err) => {
                    this.logger.appendLine(`AppleScript process error: ${err.message}`);
                    this.fallbackToVSCode(err.message, options.type);
                    resolve();
                });

                child.on('close', (code) => {
                    if (code !== 0) {
                        this.logger.appendLine(`AppleScript exited with code ${code}`);
                    }
                    resolve();
                });
            });
        }

        // Windows/Linux: Use node-notifier with vendor binaries
        // Resolve path to vendor binaries using VS Code extension path
        const vendorPath = path.join(this.extensionPath, 'dist', 'vendor');
        let customPath: string | undefined;
        if (process.platform === 'win32') {
            customPath = path.join(vendorPath, 'snoreToast', process.arch === 'x64' ? 'snoretoast-x64.exe' : 'snoretoast-x86.exe');
        }

        const config: any = {
            title: title,
            message: message,
            sound: sound,
            customPath: customPath,
            wait: false
        };

        return new Promise((resolve) => {
            const nc = process.platform === 'win32' ? new notifier.WindowsToaster(config) : notifier;
            nc.notify(config, (err: Error | null, response: any) => {
                if (err) {
                    this.logger.appendLine(`Notification error: ${err.message}`);
                    this.fallbackToVSCode(err.message, options.type);
                }
                resolve();
            });
        });
    }

    private fallbackToVSCode(errorMessage: string, type?: 'info' | 'warn' | 'error') {
        const errorMsg = `Host Notification Failed: ${errorMessage}`;
        if (type === 'error') {
            vscode.window.showErrorMessage(errorMsg);
        } else {
            vscode.window.showWarningMessage(errorMsg);
        }
    }
}
