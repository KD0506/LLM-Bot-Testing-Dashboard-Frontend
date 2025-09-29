"use client"

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from './Header';
import TabButton from './TabButton';
import { HelpSectionBotTabs, HELP_SECTION_BOT_TABS, TestSuitSubTabs, TEST_SUIT_SUB_TABS } from '../helpers/enums';
import HelpSectionChatTab from './HelpSectionChatTab';
import TestCasesTab from './consultBotTabs.tsx/TestCasesTab';
import TestCaseExecutionTab from './consultBotTabs.tsx/TestCaseExecutionTab';

const HelpSectionBot: React.FC = () => {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<string>(HelpSectionBotTabs.EMULATOR);
    const [activeSubTab, setActiveSubTab] = useState<string>(TestSuitSubTabs.TEST_CASES);

    const handleTabSelect = (tabKey: string) => {
        setActiveTab(tabKey);
        // Reset sub-tab to default when switching main tabs
        if (tabKey === HelpSectionBotTabs.TEST_SUIT) {
            setActiveSubTab(TestSuitSubTabs.TEST_CASES);
        }
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case HelpSectionBotTabs.EMULATOR:
                return <HelpSectionChatTab />;
            case HelpSectionBotTabs.TEST_SUIT:
                // Render content based on sub-tab
                switch (activeSubTab) {
                    case TestSuitSubTabs.TEST_CASES:
                        return <TestCasesTab />;
                    case TestSuitSubTabs.TEST_CASE_EXECUTION:
                        return <TestCaseExecutionTab />;
                    default:
                        return <TestCasesTab />;
                }
            case HelpSectionBotTabs.CONFIG:
                return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="text-center text-gray-500">Config tab content coming soon...</div>
                </div>;
            case HelpSectionBotTabs.ANALYSTICS:
                return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="text-center text-gray-500">Analytics tab content coming soon...</div>
                </div>;
            case HelpSectionBotTabs.CONVERSATION:
                return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="text-center text-gray-500">Conversation tab content coming soon...</div>
                </div>;
            default:
                return null;
        }
    };

    const getCurrentTabTitle = () => {
        const currentTab = HELP_SECTION_BOT_TABS.find(tab => tab.key === activeTab);
        return currentTab ? currentTab.title : 'Help Section Bot';
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Header
                title={getCurrentTabTitle()}
                showDropdown={true}
                onTabSelect={handleTabSelect}
                currentTab={activeTab}
                tabs={HELP_SECTION_BOT_TABS}
            />

            {/* Sub-tabs for TestSuit only */}
            {activeTab === HelpSectionBotTabs.TEST_SUIT && (
                <div className="bg-white border-b border-gray-200">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex space-x-8">
                            {TEST_SUIT_SUB_TABS.map((tab) => (
                                <TabButton
                                    key={tab.key}
                                    tab={tab}
                                    isActive={activeSubTab === tab.key}
                                    onClick={setActiveSubTab}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Tab Content */}
            <div className="py-6">
                {renderTabContent()}
            </div>
        </div>
    );
};

export default HelpSectionBot; 