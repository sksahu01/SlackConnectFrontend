import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { apiService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const MessagePage: React.FC = () => {
    const [selectedChannel, setSelectedChannel] = useState('');
    const [message, setMessage] = useState('');
    const [scheduledDate, setScheduledDate] = useState('');
    const [scheduledTime, setScheduledTime] = useState('');
    const [messageType, setMessageType] = useState<'immediate' | 'scheduled'>('immediate');

    const queryClient = useQueryClient();

    const { data: channels, isLoading: channelsLoading } = useQuery(
        'channels',
        () => apiService.getChannels(),
        {
            staleTime: 5 * 60 * 1000, // 5 minutes
        }
    );

    const sendMessageMutation = useMutation(
        () => apiService.sendMessage({ channelId: selectedChannel, message }),
        {
            onSuccess: () => {
                toast.success('Message sent successfully!');
                setMessage('');
                setSelectedChannel('');
            },
            onError: (error: any) => {
                toast.error(error.response?.data?.error || 'Failed to send message');
            },
        }
    );

    const scheduleMessageMutation = useMutation(
        () => {
            const scheduledFor = new Date(`${scheduledDate}T${scheduledTime}`);
            return apiService.scheduleMessage({
                channelId: selectedChannel,
                message,
                scheduledFor: scheduledFor.toISOString()
            });
        },
        {
            onSuccess: () => {
                toast.success('Message scheduled successfully!');
                setMessage('');
                setSelectedChannel('');
                setScheduledDate('');
                setScheduledTime('');
                queryClient.invalidateQueries('messageStats');
                queryClient.invalidateQueries('recentMessages');
            },
            onError: (error: any) => {
                toast.error(error.response?.data?.error || 'Failed to schedule message');
            },
        }
    );

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedChannel || !message.trim()) {
            toast.error('Please select a channel and enter a message');
            return;
        }

        if (messageType === 'scheduled') {
            if (!scheduledDate || !scheduledTime) {
                toast.error('Please select a date and time for scheduling');
                return;
            }

            const scheduledDateTime = new Date(`${scheduledDate}T${scheduledTime}`);
            if (scheduledDateTime <= new Date()) {
                toast.error('Scheduled time must be in the future');
                return;
            }

            scheduleMessageMutation.mutate();
        } else {
            sendMessageMutation.mutate();
        }
    };

    const isLoading = sendMessageMutation.isLoading || scheduleMessageMutation.isLoading;

    if (channelsLoading) {
        return <LoadingSpinner />;
    }

    // Get minimum date/time for scheduling (current time + 1 minute)
    const now = new Date();
    const minDate = now.toISOString().split('T')[0];
    const minTime = new Date(now.getTime() + 60000).toTimeString().slice(0, 5);

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Send Message</h1>
                <p className="text-gray-600">Send a message immediately or schedule it for later</p>
            </div>

            <div className="card">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Message Type Selection */}
                    <div>
                        <label className="text-base font-medium text-gray-900">Message Type</label>
                        <div className="mt-2 space-y-2">
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="messageType"
                                    value="immediate"
                                    checked={messageType === 'immediate'}
                                    onChange={(e) => setMessageType(e.target.value as 'immediate')}
                                    className="h-4 w-4 text-slack-primary focus:ring-slack-primary border-gray-300"
                                />
                                <span className="ml-2 text-sm text-gray-700">Send immediately</span>
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="messageType"
                                    value="scheduled"
                                    checked={messageType === 'scheduled'}
                                    onChange={(e) => setMessageType(e.target.value as 'scheduled')}
                                    className="h-4 w-4 text-slack-primary focus:ring-slack-primary border-gray-300"
                                />
                                <span className="ml-2 text-sm text-gray-700">Schedule for later</span>
                            </label>
                        </div>
                    </div>

                    {/* Channel Selection */}
                    <div>
                        <label htmlFor="channel" className="block text-sm font-medium text-gray-700">
                            Select Channel
                        </label>
                        <select
                            id="channel"
                            value={selectedChannel}
                            onChange={(e) => setSelectedChannel(e.target.value)}
                            className="select mt-1"
                            required
                        >
                            <option value="">Choose a channel...</option>
                            {channels?.map((channel) => (
                                <option key={channel.id} value={channel.id}>
                                    #{channel.name} {channel.isPrivate ? '🔒' : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Message Input */}
                    <div>
                        <label htmlFor="message" className="block text-sm font-medium text-gray-700">
                            Message
                        </label>
                        <textarea
                            id="message"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Type your message here..."
                            className="textarea mt-1"
                            rows={4}
                            maxLength={4000}
                            required
                        />
                        <p className="mt-1 text-sm text-gray-500">
                            {message.length}/4000 characters
                        </p>
                    </div>

                    {/* Scheduling Options */}
                    {messageType === 'scheduled' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="scheduledDate" className="block text-sm font-medium text-gray-700">
                                    Date
                                </label>
                                <input
                                    type="date"
                                    id="scheduledDate"
                                    value={scheduledDate}
                                    onChange={(e) => setScheduledDate(e.target.value)}
                                    min={minDate}
                                    className="input mt-1"
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="scheduledTime" className="block text-sm font-medium text-gray-700">
                                    Time
                                </label>
                                <input
                                    type="time"
                                    id="scheduledTime"
                                    value={scheduledTime}
                                    onChange={(e) => setScheduledTime(e.target.value)}
                                    min={scheduledDate === minDate ? minTime : undefined}
                                    className="input mt-1"
                                    required
                                />
                            </div>
                        </div>
                    )}

                    {/* Preview */}
                    {selectedChannel && message && channels && (
                        <div className="bg-gray-50 rounded-lg p-4">
                            <h4 className="text-sm font-medium text-gray-900 mb-2">Preview</h4>
                            <div className="bg-white rounded border border-gray-200 p-3">
                                <div className="flex items-center mb-2">
                                    <span className="text-sm font-medium text-gray-600">
                                        #{channels.find(c => c.id === selectedChannel)?.name}
                                    </span>
                                    {messageType === 'scheduled' && scheduledDate && scheduledTime && (
                                        <span className="ml-2 text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                                            Scheduled for {new Date(`${scheduledDate}T${scheduledTime}`).toLocaleString()}
                                        </span>
                                    )}
                                </div>
                                <p className="text-sm text-gray-800 whitespace-pre-wrap">{message}</p>
                            </div>
                        </div>
                    )}

                    {/* Submit Button */}
                    <div className="flex justify-end space-x-3">
                        <button
                            type="button"
                            onClick={() => {
                                setMessage('');
                                setSelectedChannel('');
                                setScheduledDate('');
                                setScheduledTime('');
                            }}
                            className="btn btn-outline"
                            disabled={isLoading}
                        >
                            Clear
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading || !selectedChannel || !message.trim()}
                            className="btn btn-primary"
                        >
                            {isLoading ? (
                                <span className="flex items-center">
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                    {messageType === 'scheduled' ? 'Scheduling...' : 'Sending...'}
                                </span>
                            ) : (
                                messageType === 'scheduled' ? 'Schedule Message' : 'Send Message'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default MessagePage;
