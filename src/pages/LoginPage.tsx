import React from 'react';
import { useAuth } from '../hooks/useAuth';

const LoginPage: React.FC = () => {
    const { initiateSlackAuth } = useAuth();

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Welcome to Slack Connect
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Schedule and send messages to your Slack workspace
                    </p>
                </div>

                <div className="mt-8 space-y-6">
                    <div className="text-center">
                        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                                        Features
                                    </h3>
                                    <ul className="text-left space-y-2 text-sm text-gray-600">
                                        <li className="flex items-center">
                                            <span className="mr-2">💬</span>
                                            Send messages immediately to any channel
                                        </li>
                                        <li className="flex items-center">
                                            <span className="mr-2">📅</span>
                                            Schedule messages for future delivery
                                        </li>
                                        <li className="flex items-center">
                                            <span className="mr-2">📊</span>
                                            Track your message history and statistics
                                        </li>
                                        <li className="flex items-center">
                                            <span className="mr-2">🔒</span>
                                            Secure OAuth 2.0 authentication with Slack
                                        </li>
                                    </ul>
                                </div>

                                <div className="pt-6">
                                    <button
                                        onClick={initiateSlackAuth}
                                        className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-slack-primary hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                                    >
                                        <svg
                                            className="w-5 h-5 mr-2"
                                            viewBox="0 0 24 24"
                                            fill="currentColor"
                                        >
                                            <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52-2.523c0-1.393 1.127-2.52 2.52-2.52h2.52v2.52c0 1.393-1.127 2.52-2.52 2.52h-.005zm0-6.82c-1.393 0-2.52-1.127-2.52-2.52s1.127-2.52 2.52-2.52 2.52 1.127 2.52 2.52v2.52H5.042zM11.861 5.042a2.528 2.528 0 0 1 2.523-2.52c1.393 0 2.52 1.127 2.52 2.52s-1.127 2.52-2.52 2.52h-2.52V5.042h-.003zm6.82 0c0-1.393 1.127-2.52 2.52-2.52s2.52 1.127 2.52 2.52-1.127 2.52-2.52 2.52h-2.52V5.042zm2.52 6.82c1.393 0 2.52 1.127 2.52 2.52s-1.127 2.52-2.52 2.52-2.52-1.127-2.52-2.52v-2.52h2.52zm-6.82 0v2.52c0 1.393-1.127 2.52-2.52 2.52s-2.52-1.127-2.52-2.52 1.127-2.52 2.52-2.52h2.52z" />
                                        </svg>
                                        Connect with Slack
                                    </button>

                                    <p className="mt-3 text-xs text-gray-500 text-center">
                                        By connecting, you agree to allow this app to send messages on your behalf
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
