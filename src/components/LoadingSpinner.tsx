import React from 'react';

const LoadingSpinner: React.FC = () => {
    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slack-primary"></div>
                <span className="text-gray-600">Loading...</span>
            </div>
        </div>
    );
};

export default LoadingSpinner;
