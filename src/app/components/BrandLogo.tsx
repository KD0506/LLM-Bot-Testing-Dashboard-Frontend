import React from 'react';
import { BotIcon } from './TabIcons';

interface BrandLogoProps {
    onClick: () => void;
    title?: string;
}

const BrandLogo: React.FC<BrandLogoProps> = ({ 
    onClick, 
    title = "Bot Operations" 
}) => {
    return (
        <button
            onClick={onClick}
            className="flex items-center space-x-3 hover:opacity-80 transition-opacity"
            aria-label="Go to home page"
        >
            <div className="flex items-center space-x-2">
                <BotIcon className="w-8 h-8 text-blue-600" />
                <span className="font-bold text-lg text-gray-800">{title}</span>
            </div>
        </button>
    );
};

export default BrandLogo; 