export interface User {
    userId: string;
    teamId: string;
    teamName: string;
    userName: string;
}

export interface SlackChannel {
    id: string;
    name: string;
    isPrivate: boolean;
    isMember: boolean;
}

export interface ScheduledMessage {
    id: string;
    channelId: string;
    channelName: string;
    message: string;
    scheduledFor: string; // ISO date string
    status: 'pending' | 'sent' | 'failed' | 'cancelled';
    createdAt: string;
    sentAt?: string;
    error?: string;
}

export interface MessageStats {
    total: number;
    pending: number;
    sent: number;
    failed: number;
    cancelled: number;
}

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface SendMessageRequest {
    channelId: string;
    message: string;
}

export interface ScheduleMessageRequest {
    channelId: string;
    message: string;
    scheduledFor: string; // ISO date string
}

export interface ConnectionStatus {
    connected: boolean;
    teamId?: string;
    teamName?: string;
    error?: string;
    lastChecked: string;
}

export interface SlackUserInfo {
    id: string;
    name: string;
    teamId: string;
    teamName: string;
    slackInfo: {
        realName?: string;
        displayName?: string;
        email?: string;
        image?: string;
        timezone?: string;
    };
}
