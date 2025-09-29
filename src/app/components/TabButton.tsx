import React from 'react';
import { TabConfig, TabButtonProps } from '../../types';

const TabButton: React.FC<TabButtonProps> = ({ tab, isActive, onClick }) => {
    return (
        <button
            onClick={() => onClick(tab.key)}
            className={`py-4 px-6 border-b-2 font-semibold text-sm transition-all duration-200 ${isActive
                ? `${tab.activeColor} bg-blue-50`
                : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-400 hover:bg-gray-50'
                }`}
        >
            {tab.title}
        </button>
    );
};

export default TabButton; 