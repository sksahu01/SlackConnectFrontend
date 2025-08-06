import React from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { apiService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';

const DashboardPage: React.FC = () => {
    const { user } = useAuth();

    const { data: stats, isLoading: statsLoading } = useQuery(
        'messageStats',
        () => apiService.getMessageStats(),
        {
            refetchInterval: 30000,
            staleTime: 30000
        }
    );

    const { data: connectionStatus, isLoading: connectionLoading } = useQuery(
        'connectionStatus',
        () => apiService.getConnectionStatus(),
        {
            refetchInterval: 60000,
            staleTime: 60000
        }
    );

    const { data: recentMessages, isLoading: messagesLoading } = useQuery(
        'recentMessages',
        () => apiService.getScheduledMessages(),
        {
            select: (messages) => messages.slice(0, 5), // Show only the 5 most recent
            refetchInterval: 30000,
        }
    );

    if (statsLoading || connectionLoading || messagesLoading) {
        return <LoadingSpinner />;
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-600">Welcome back, {user?.userName}!</p>
            </div>

            {/* Connection Status */}
            <div className="card">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-medium text-gray-900">Slack Connection</h3>
                        <p className="text-sm text-gray-500">
                            {connectionStatus?.connected ? 'Connected' : 'Disconnected'}
                        </p>
                    </div>
                    <div className={`w-3 h-3 rounded-full ${connectionStatus?.connected ? 'bg-green-500' : 'bg-red-500'
                        }`} />
                </div>
                {connectionStatus?.connected && (
                    <div className="mt-2">
                        <p className="text-sm text-gray-600">
                            Team: {connectionStatus.teamName}
                        </p>
                        <p className="text-xs text-gray-400">
                            Last checked: {new Date(connectionStatus.lastChecked).toLocaleString()}
                        </p>
                    </div>
                )}
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="card">
                    <div className="flex items-center">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <span className="text-blue-600">📊</span>
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Total Messages</p>
                            <p className="text-2xl font-semibold text-gray-900">{stats?.total || 0}</p>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="flex items-center">
                        <div className="p-2 bg-yellow-100 rounded-lg">
                            <span className="text-yellow-600">⏳</span>
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Pending</p>
                            <p className="text-2xl font-semibold text-gray-900">{stats?.pending || 0}</p>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="flex items-center">
                        <div className="p-2 bg-green-100 rounded-lg">
                            <span className="text-green-600">✅</span>
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Sent</p>
                            <p className="text-2xl font-semibold text-gray-900">{stats?.sent || 0}</p>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="flex items-center">
                        <div className="p-2 bg-red-100 rounded-lg">
                            <span className="text-red-600">❌</span>
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Failed</p>
                            <p className="text-2xl font-semibold text-gray-900">{stats?.failed || 0}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Link
                        to="/message"
                        className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <div className="p-2 bg-slack-primary bg-opacity-10 rounded-lg">
                            <span className="text-slack-primary">💬</span>
                        </div>
                        <div className="ml-4">
                            <p className="font-medium text-gray-900">Send Message</p>
                            <p className="text-sm text-gray-500">Send a message immediately or schedule for later</p>
                        </div>
                    </Link>

                    <Link
                        to="/scheduled"
                        className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <div className="p-2 bg-slack-secondary bg-opacity-10 rounded-lg">
                            <span className="text-slack-secondary">📅</span>
                        </div>
                        <div className="ml-4">
                            <p className="font-medium text-gray-900">Scheduled Messages</p>
                            <p className="text-sm text-gray-500">View and manage your scheduled messages</p>
                        </div>
                    </Link>
                </div>
            </div>

            {/* Recent Messages */}
            {recentMessages && recentMessages.length > 0 && (
                <div className="card">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-medium text-gray-900">Recent Messages</h3>
                        <Link
                            to="/scheduled"
                            className="text-sm text-slack-primary hover:text-purple-800"
                        >
                            View all
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {recentMessages.map((message) => (
                            <div key={message.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                                <div>
                                    <p className="text-sm font-medium text-gray-900">#{message.channelName}</p>
                                    <p className="text-xs text-gray-500 truncate max-w-xs">
                                        {message.message}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-400">
                                        {new Date(message.scheduledFor).toLocaleDateString()}
                                    </p>
                                    <span className={`inline-block px-2 py-1 text-xs rounded-full ${message.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                            message.status === 'sent' ? 'bg-green-100 text-green-800' :
                                                message.status === 'failed' ? 'bg-red-100 text-red-800' :
                                                    'bg-gray-100 text-gray-800'
                                        }`}>
                                        {message.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardPage;
