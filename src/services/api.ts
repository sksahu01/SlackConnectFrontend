import axios, { AxiosInstance, AxiosResponse } from 'axios';
import toast from 'react-hot-toast';
import type {
    ApiResponse,
    User,
    SlackChannel,
    ScheduledMessage,
    MessageStats,
    SendMessageRequest,
    ScheduleMessageRequest,
    ConnectionStatus,
    SlackUserInfo,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

class ApiService {
    private api: AxiosInstance;

    constructor() {
        this.api = axios.create({
            baseURL: API_BASE_URL,
            timeout: 30000,
        });

        // Request interceptor to add auth token
        this.api.interceptors.request.use(
            (config) => {
                const token = localStorage.getItem('auth_token');
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
                return config;
            },
            (error) => {
                return Promise.reject(error);
            }
        );

        // Response interceptor to handle errors
        this.api.interceptors.response.use(
            (response: AxiosResponse<ApiResponse>) => {
                return response;
            },
            (error) => {
                if (error.response?.status === 401) {
                    // Unauthorized - clear token and redirect to login
                    localStorage.removeItem('auth_token');
                    window.location.href = '/';
                } else if (error.response?.data?.error) {
                    toast.error(error.response.data.error);
                } else if (error.message) {
                    toast.error(error.message);
                } else {
                    toast.error('An unexpected error occurred');
                }
                return Promise.reject(error);
            }
        );
    }

    // Auth methods
    async initiateSlackAuth(): Promise<{ authUrl: string; state: string }> {
        const response = await this.api.get<ApiResponse<{ authUrl: string; state: string }>>('/auth/slack');
        return response.data.data!;
    }

    async verifyToken(token: string): Promise<User> {
        const response = await this.api.post<ApiResponse<User>>('/auth/verify', { token });
        return response.data.data!;
    }

    async logout(): Promise<void> {
        await this.api.post('/auth/logout');
        localStorage.removeItem('auth_token');
    }

    // Slack methods
    async getChannels(): Promise<SlackChannel[]> {
        const response = await this.api.get<ApiResponse<SlackChannel[]>>('/slack/channels');
        return response.data.data!;
    }

    async sendMessage(request: SendMessageRequest): Promise<void> {
        await this.api.post<ApiResponse>('/slack/send-message', request);
    }

    async getUserInfo(): Promise<SlackUserInfo> {
        const response = await this.api.get<ApiResponse<SlackUserInfo>>('/slack/user-info');
        return response.data.data!;
    }

    async getConnectionStatus(): Promise<ConnectionStatus> {
        const response = await this.api.get<ApiResponse<ConnectionStatus>>('/slack/connection-status');
        return response.data.data!;
    }

    // Message scheduling methods
    async scheduleMessage(request: ScheduleMessageRequest): Promise<ScheduledMessage> {
        const response = await this.api.post<ApiResponse<ScheduledMessage>>('/messages/schedule', request);
        return response.data.data!;
    }

    async getScheduledMessages(): Promise<ScheduledMessage[]> {
        const response = await this.api.get<ApiResponse<ScheduledMessage[]>>('/messages/scheduled');
        return response.data.data!;
    }

    async cancelScheduledMessage(messageId: string): Promise<void> {
        await this.api.delete(`/messages/scheduled/${messageId}`);
    }

    async sendScheduledMessageNow(messageId: string): Promise<void> {
        await this.api.post(`/messages/send-now/${messageId}`);
    }

    async getMessageStats(): Promise<MessageStats> {
        const response = await this.api.get<ApiResponse<MessageStats>>('/messages/stats');
        return response.data.data!;
    }
}

export const apiService = new ApiService();
export default apiService;
