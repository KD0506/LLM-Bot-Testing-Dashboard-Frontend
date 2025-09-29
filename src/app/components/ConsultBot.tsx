"use client"

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from './Header';
import TabButton from './TabButton';
import { ConsultBotTabs, CONSULT_BOT_TABS, TestSuitSubTabs, TEST_SUIT_SUB_TABS } from '../helpers/enums';
import ChatTab from './consultBotTabs.tsx/ChatTab';
import TestCasesTab from './consultBotTabs.tsx/TestCasesTab';
import TestCaseExecutionTab from './consultBotTabs.tsx/TestCaseExecutionTab';

const ConsultBot: React.FC = () => {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<string>(ConsultBotTabs.EMULATOR);
    const [activeSubTab, setActiveSubTab] = useState<string>(TestSuitSubTabs.TEST_CASES);

    const handleTabSelect = (tabKey: string) => {
        setActiveTab(tabKey);
        // Reset sub-tab to default when switching main tabs
        if (tabKey === ConsultBotTabs.TEST_SUIT) {
            setActiveSubTab(TestSuitSubTabs.TEST_CASES);
        }
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case ConsultBotTabs.EMULATOR:
                return <ChatTab />;
            case ConsultBotTabs.TEST_SUIT:
                // Render content based on sub-tab
                switch (activeSubTab) {
                    case TestSuitSubTabs.TEST_CASES:
                        return <TestCasesTab />;
                    case TestSuitSubTabs.TEST_CASE_EXECUTION:
                        return <TestCaseExecutionTab />;
                    default:
                        return <TestCasesTab />;
                }
            case ConsultBotTabs.CONFIG:
                return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="text-center text-gray-500">Config tab content coming soon...</div>
                </div>;
            case ConsultBotTabs.ANALYSTICS:
                return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="text-center text-gray-500">Analytics tab content coming soon...</div>
                </div>;
            case ConsultBotTabs.CONVERSATION:
                return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="text-center text-gray-500">Conversation tab content coming soon...</div>
                </div>;
            default:
                return null;
        }
    };

    const getCurrentTabTitle = () => {
        const currentTab = CONSULT_BOT_TABS.find(tab => tab.key === activeTab);
        return currentTab ? currentTab.title : 'Consult Bot';
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Header
                title={getCurrentTabTitle()}
                showDropdown={true}
                onTabSelect={handleTabSelect}
                currentTab={activeTab}
                tabs={CONSULT_BOT_TABS}
            />

            {/* Sub-tabs for TestSuit only */}
            {activeTab === ConsultBotTabs.TEST_SUIT && (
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

export default ConsultBot;
