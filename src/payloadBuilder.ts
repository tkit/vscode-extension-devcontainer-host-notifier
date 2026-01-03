import { NotificationOptions } from './notificationService';

export interface NotificationConfig {
    defaultTitle: string | null;
    enableSound: boolean;
}

export class PayloadBuilder {
    public build(
        jsonContent: string,
        config: NotificationConfig,
        workspaceName: string
    ): NotificationOptions | null {
        if (!jsonContent.trim()) {
            return null;
        }

        let json: any;
        try {
            json = JSON.parse(jsonContent);
        } catch (e) {
            console.error('Failed to parse JSON content:', e);
            return null;
        }

        // Determine Title
        let title = json.title;
        if (!title) {
            if (config.defaultTitle) {
                title = config.defaultTitle;
            } else {
                title = workspaceName;
            }
        }

        // Determine Sound
        let sound = true;
        if (!config.enableSound) {
            sound = false;
        } else {
            sound = json.sound !== undefined ? json.sound : true;
        }

        return {
            message: json.message || 'Task Finished',
            title: title,
            type: json.type || 'info',
            sound: sound
        };
    }
}
