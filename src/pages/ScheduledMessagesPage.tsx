import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { apiService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const ScheduledMessagesPage: React.FC = () => {
    const [filter, setFilter] = useState<'all' | 'pending' | 'sent' | 'failed'>('all');
    const queryClient = useQueryClient();

    const { data: messages, isLoading } = useQuery(
        'scheduledMessages',
        () => apiService.getScheduledMessages(),
        {
            refetchInterval: 30000, // Refetch every 30 seconds
        }
    );

    const cancelMessageMutation = useMutation(
        (messageId: string) => apiService.cancelScheduledMessage(messageId),
        {
            onSuccess: () => {
                toast.success('Message cancelled successfully');
                queryClient.invalidateQueries('scheduledMessages');
                queryClient.invalidateQueries('messageStats');
            },
            onError: () => {
                toast.error('Failed to cancel message');
            },
        }
    );

    const sendNowMutation = useMutation(
        (messageId: string) => apiService.sendScheduledMessageNow(messageId),
        {
            onSuccess: () => {
                toast.success('Message sent successfully');
                queryClient.invalidateQueries('scheduledMessages');
                queryClient.invalidateQueries('messageStats');
            },
            onError: () => {
                toast.error('Failed to send message');
            },
        }
    );

    if (isLoading) {
        return <LoadingSpinner />;
    }

    const filteredMessages = messages?.filter(message => {
        if (filter === 'all') return true;
        return message.status === filter;
    }) || [];

    const getStatusBadge = (status: string) => {
        const statusConfig = {
            pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending' },
            sent: { bg: 'bg-green-100', text: 'text-green-800', label: 'Sent' },
            failed: { bg: 'bg-red-100', text: 'text-red-800', label: 'Failed' },
            cancelled: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Cancelled' },
        };

        const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;

        return (
            <span className={`inline-block px-2 py-1 text-xs rounded-full ${config.bg} ${config.text}`}>
                {config.label}
            </span>
        );
    };

    const canCancel = (message: any) => {
        return message.status === 'pending' && new Date(message.scheduledFor) > new Date();
    };

    const canSendNow = (message: any) => {
        return message.status === 'pending';
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Scheduled Messages</h1>
                <p className="text-gray-600">Manage your scheduled messages</p>
            </div>

            {/* Filter Tabs */}
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8">
                    {[
                        { key: 'all', label: 'All Messages' },
                        { key: 'pending', label: 'Pending' },
                        { key: 'sent', label: 'Sent' },
                        { key: 'failed', label: 'Failed' },
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setFilter(tab.key as any)}
                            className={`py-2 px-1 border-b-2 font-medium text-sm ${filter === tab.key
                                    ? 'border-slack-primary text-slack-primary'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            {tab.label}
                            {messages && (
                                <span className="ml-2 bg-gray-100 text-gray-900 py-0.5 px-2 rounded-full text-xs">
                                    {tab.key === 'all'
                                        ? messages.length
                                        : messages.filter(m => m.status === tab.key).length
                                    }
                                </span>
                            )}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Messages List */}
            {filteredMessages.length === 0 ? (
                <div className="text-center py-12">
                    <div className="text-gray-400 text-6xl mb-4">📅</div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No scheduled messages</h3>
                    <p className="text-gray-500">
                        {filter === 'all'
                            ? "You haven't scheduled any messages yet."
                            : `No ${filter} messages found.`
                        }
                    </p>
                    {filter === 'all' && (
                        <div className="mt-6">
                            <a
                                href="/message"
                                className="btn btn-primary"
                            >
                                Schedule Your First Message
                            </a>
                        </div>
                    )}
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredMessages.map((message) => (
                        <div key={message.id} className="card">
                            <div className="flex items-start justify-between">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center space-x-2 mb-2">
                                        <h3 className="text-sm font-medium text-gray-900">
                                            #{message.channelName}
                                        </h3>
                                        {getStatusBadge(message.status)}
                                    </div>

                                    <p className="text-sm text-gray-800 mb-3 break-words">
                                        {message.message}
                                    </p>

                                    <div className="flex items-center text-xs text-gray-500 space-x-4">
                                        <span>
                                            📅 Scheduled: {format(new Date(message.scheduledFor), 'MMM d, yyyy h:mm a')}
                                        </span>
                                        <span>
                                            📝 Created: {format(new Date(message.createdAt), 'MMM d, yyyy h:mm a')}
                                        </span>
                                        {message.sentAt && (
                                            <span>
                                                ✅ Sent: {format(new Date(message.sentAt), 'MMM d, yyyy h:mm a')}
                                            </span>
                                        )}
                                    </div>

                                    {message.error && (
                                        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-600">
                                            Error: {message.error}
                                        </div>
                                    )}
                                </div>

                                {/* Action Buttons */}
                                <div className="flex items-center space-x-2 ml-4">
                                    {canSendNow(message) && (
                                        <button
                                            onClick={() => {
                                                if (window.confirm('Are you sure you want to send this message now?')) {
                                                    sendNowMutation.mutate(message.id);
                                                }
                                            }}
                                            disabled={sendNowMutation.isLoading}
                                            className="text-xs btn btn-secondary"
                                        >
                                            Send Now
                                        </button>
                                    )}

                                    {canCancel(message) && (
                                        <button
                                            onClick={() => {
                                                if (window.confirm('Are you sure you want to cancel this scheduled message?')) {
                                                    cancelMessageMutation.mutate(message.id);
                                                }
                                            }}
                                            disabled={cancelMessageMutation.isLoading}
                                            className="text-xs btn btn-outline hover:btn-danger"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Summary Stats */}
            {messages && messages.length > 0 && (
                <div className="card bg-gray-50">
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Summary</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                            <p className="text-2xl font-semibold text-blue-600">{messages.length}</p>
                            <p className="text-xs text-gray-500">Total</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-semibold text-yellow-600">
                                {messages.filter(m => m.status === 'pending').length}
                            </p>
                            <p className="text-xs text-gray-500">Pending</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-semibold text-green-600">
                                {messages.filter(m => m.status === 'sent').length}
                            </p>
                            <p className="text-xs text-gray-500">Sent</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-semibold text-red-600">
                                {messages.filter(m => m.status === 'failed').length}
                            </p>
                            <p className="text-xs text-gray-500">Failed</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ScheduledMessagesPage;
