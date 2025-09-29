"use client"

import React from 'react';
import { useRouter } from 'next/navigation';
import { HeaderProps } from '../../types';
import { TabConfig } from '../../types';
import NavigationDropdown from './NavigationDropdown';
import BrandLogo from './BrandLogo';
import HeaderButton from './HeaderButton';
import { HomeIcon, getTabIcon } from './TabIcons';

const Header: React.FC<HeaderProps & {
    showDropdown?: boolean,
    onTabSelect?: (tabKey: string) => void,
    currentTab?: string,
    tabs?: TabConfig[]
}> = ({
    title,
    showBackButton = true,
    showDropdown = false,
    onTabSelect,
    currentTab,
    tabs = []
}) => {
    const router = useRouter();

    const handleLogoClick = () => {
        router.push('/');
    };

    const handleHomeClick = () => {
        router.push('/');
    };

    const handleTabSelect = (tabKey: string) => {
        if (onTabSelect) {
            onTabSelect(tabKey);
        }
    };

    // Get current tab details
    const currentTabData = tabs.find(tab => tab.key === currentTab);
    const CurrentTabIcon = currentTab ? getTabIcon(currentTab) : null;

    return (
        <header className="sticky top-0 z-50 bg-white shadow-lg border-b border-gray-100 backdrop-blur-sm">
            <div className="max-w-full mx-auto px-6 sm:px-8 lg:px-4">
                <div className="flex items-center justify-between h-14">
                    {/* Left Section */}
                    <div className="flex items-center space-x-4">
                        {/* Navigation Dropdown */}
                        {showDropdown && tabs.length > 0 && (
                            <NavigationDropdown
                                tabs={tabs}
                                currentTab={currentTab}
                                onTabSelect={handleTabSelect}
                            />
                        )}

                        {/* Compact Dashboard Title */}
                        <div className="flex items-center space-x-3">
                            {/* Compact Bot Icon */}
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center shadow-sm">
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 1L13.5 2.5L16.17 5.17L10.58 10.76C10.21 10.27 9.62 10 9 10H5C3.9 10 3 10.9 3 12V16C3 17.1 3.9 18 5 18H9C10.1 18 11 17.1 11 16V15.24L16.42 9.83L17.5 10.91L21 9ZM7 14C6.45 14 6 13.55 6 13C6 12.45 6.45 12 7 12C7.55 12 8 12.45 8 13C8 13.55 7.55 14 7 14Z"/>
                                </svg>
                            </div>
                            {/* Compact Title Text */}
                            <div>
                                <h1 className="text-lg font-bold text-gray-900">Bot Operations Dashboard</h1>
                            </div>
                        </div>
                    </div>

                    {/* Center Section - Current Navigation */}
                    {currentTab && currentTabData && (
                        <div className="flex-1 flex justify-center">
                            <div className="flex items-center space-x-2 bg-gradient-to-r from-gray-50 to-blue-50 px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm">
                                {CurrentTabIcon && <CurrentTabIcon className="w-4 h-4 text-blue-600" />}
                                <span className="font-semibold text-gray-800 text-sm">{currentTabData.title}</span>
                            </div>
                        </div>
                    )}

                    {/* Fallback for when no current tab but title exists */}
                    {!currentTab && title && (
                        <div className="flex-1 text-center">
                            <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-gray-50 to-gray-100 px-4 py-1.5 rounded-lg border border-gray-200 shadow-sm">
                                <span className="text-sm font-semibold text-gray-800">{title}</span>
                            </div>
                        </div>
                    )}

                    {/* Right Section - Enhanced User Account */}
                    <div className="flex items-center space-x-4">
                        {/* Home Button */}
                        <button
                            onClick={handleHomeClick}
                            className="flex items-center space-x-2 bg-gradient-to-r from-blue-50 to-blue-100 px-3 py-2 rounded-lg border border-blue-200 hover:bg-gradient-to-r hover:from-blue-100 hover:to-blue-200 transition-all duration-200 shadow-sm text-blue-700 hover:text-blue-800"
                        >
                            <HomeIcon className="w-4 h-4" />
                            <span className="text-sm font-semibold">Home</span>
                        </button>
                        
                        {/* Compact User Profile Section */}
                        <div className="flex items-center space-x-2 bg-gradient-to-r from-gray-50 to-gray-100 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gradient-to-r hover:from-gray-100 hover:to-gray-200 transition-all duration-200 shadow-sm cursor-pointer group">
                            {/* Compact User Avatar */}
                            <div className="w-7 h-7 bg-gradient-to-br from-gray-500 to-gray-600 rounded-full flex items-center justify-center shadow-sm">
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                                </svg>
                            </div>
                            
                            {/* Compact User Info */}
                            <div>
                                <span className="text-sm font-semibold text-gray-900">User</span>
                            </div>
                            
                            {/* Compact Settings/Dropdown Arrow */}
                            <button className="p-1 rounded text-gray-500 hover:text-gray-700 hover:bg-white/60 transition-all duration-200">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
