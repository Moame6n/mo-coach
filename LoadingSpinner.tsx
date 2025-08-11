
import React from 'react';
import { BotIcon } from './Icons';

const LoadingSpinner: React.FC = () => {
    return (
        <div className="flex items-start gap-4 justify-start">
            <div className="w-8 h-8 flex-shrink-0 bg-blue-500 rounded-full flex items-center justify-center">
                <BotIcon className="w-5 h-5 text-white" />
            </div>
            <div className="max-w-xl p-4 rounded-2xl shadow-sm bg-white dark:bg-gray-700 rounded-tl-none">
                <div className="flex items-center justify-center space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                </div>
            </div>
        </div>
    );
};

export default LoadingSpinner;
