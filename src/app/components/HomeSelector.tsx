"use client"

import React from 'react';
import { useRouter } from 'next/navigation';
import Header from './Header';
import { AVAILABLE_BOTS } from '../helpers/enums';
import { APP_TITLE, APP_SUBTITLE, APP_NAME } from '../helpers/constants';

const HomeSelector: React.FC = () => {
    const router = useRouter();

    const handleBotClick = (route: string) => {
        router.push(route);
    };

    const renderIcon = (iconType: string) => {
        const iconProps = {
            className: "w-6 h-6",
            fill: "none",
            stroke: "currentColor",
            viewBox: "0 0 24 24"
        };

        switch (iconType) {
            case 'chat':
                return (
                    <svg {...iconProps}>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                );
            case 'help':
                return (
                    <svg {...iconProps}>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M12 2.25a9.75 9.75 0 109.5 9.75 9.75 9.75 0 00-9.5-9.75z" />
                    </svg>
                );
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Header showBackButton={false} />
            <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
                <div className="text-center p-8 bg-white rounded-lg shadow-lg max-w-md w-full">
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">
                        {APP_TITLE}
                    </h1>
                    <p className="text-gray-600 mb-8">
                        {APP_SUBTITLE}
                    </p>

                    <div className="space-y-4">
                        {AVAILABLE_BOTS.map((bot) => (
                            <button
                                key={bot.key}
                                onClick={() => handleBotClick(bot.route)}
                                className={`w-full ${bot.bgColor} ${bot.hoverColor} text-white font-semibold py-4 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center gap-3`}
                            >
                                {renderIcon(bot.icon)}
                                {bot.title}
                            </button>
                        ))}
                    </div>

                    <div className="mt-8 text-sm text-gray-500">
                        <p>{APP_NAME}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomeSelector; 