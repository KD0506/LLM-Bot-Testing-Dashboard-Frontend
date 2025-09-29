import React, { useState } from 'react';
import { TabConfig } from '../../types';
import { getTabIcon, MenuIcon } from './TabIcons';

interface NavigationDropdownProps {
    tabs: TabConfig[];
    currentTab?: string;
    onTabSelect: (tabKey: string) => void;
}

const NavigationDropdown: React.FC<NavigationDropdownProps> = ({
    tabs,
    currentTab,
    onTabSelect
}) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const handleTabSelect = (tabKey: string) => {
        onTabSelect(tabKey);
        setIsDropdownOpen(false);
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="p-3 rounded-xl text-gray-600 hover:text-gray-800 hover:bg-gray-100 transition-all duration-200 border border-gray-200 bg-white shadow-sm"
                aria-label="Toggle navigation menu"
                aria-expanded={isDropdownOpen}
            >
                <MenuIcon />
            </button>

            {/* Dropdown Content */}
            {isDropdownOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsDropdownOpen(false)}
                        aria-hidden="true"
                    />
                    
                    {/* Dropdown Menu */}
                    <div 
                        className="absolute left-0 top-full mt-2 w-56 bg-white border border-gray-200 rounded-xl shadow-xl z-20 overflow-hidden"
                        role="menu"
                        aria-orientation="vertical"
                    >
                        <div className="py-2">
                            {tabs.map((tab) => {
                                const IconComponent = getTabIcon(tab.key);
                                const isActive = currentTab === tab.key;
                                
                                return (
                                    <button
                                        key={tab.key}
                                        onClick={() => handleTabSelect(tab.key)}
                                        className={`w-full text-left px-4 py-3 text-sm transition-all duration-200 flex items-center space-x-3 ${
                                            isActive
                                                ? 'bg-blue-600 text-white font-semibold'
                                                : 'text-gray-700 hover:bg-blue-50 hover:text-blue-600'
                                        }`}
                                        role="menuitem"
                                        aria-current={isActive ? 'page' : undefined}
                                    >
                                        <IconComponent className={`w-5 h-5 ${
                                            isActive ? 'text-white' : 'text-gray-500'
                                        }`} />
                                        <span>{tab.title}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default NavigationDropdown; 