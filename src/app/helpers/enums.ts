export enum BotTypes {
    CONSULT_BOT = 'consult-bot',
    HELP_SECTION_BOT = 'help-section'
}

export enum BotTitles {
    CONSULT_BOT = 'Consult Bot',
    HELP_SECTION_BOT = 'Help Section Bot'
}

import { BotConfig, TabConfig } from '../../types';

export const AVAILABLE_BOTS: BotConfig[] = [
    {
        key: BotTypes.CONSULT_BOT,
        title: BotTitles.CONSULT_BOT,
        route: '/consult-bot',
        bgColor: 'bg-blue-600',
        hoverColor: 'hover:bg-blue-700',
        description: 'Get medical consultation and support',
        icon: 'chat'
    },
    {
        key: BotTypes.HELP_SECTION_BOT,
        title: BotTitles.HELP_SECTION_BOT,
        route: '/help-section',
        bgColor: 'bg-green-600',
        hoverColor: 'hover:bg-green-700',
        description: 'Get help with account and support',
        icon: 'help'
    }
];

export enum ConsultBotTabs {
    CONFIG = 'config',
    EMULATOR = 'emulator',
    TEST_SUIT = 'testSuit',
    ANALYSTICS = 'analytics',
    CONVERSATION = 'conversation'
}

export enum ConsultBotTabTitles {
    CONFIG = 'Config',
    EMULATOR = 'Emulator',
    TEST_SUIT = 'Test Suite',
    ANALYSTICS = 'Observability',
    CONVERSATION = 'Conversations'
}

export enum HelpSectionBotTabs {
    CONFIG = 'config',
    EMULATOR = 'emulator',
    TEST_SUIT = 'testSuit',
    ANALYSTICS = 'analytics',
    CONVERSATION = 'conversation'
}

export enum HelpSectionBotTabTitles {
    CONFIG = 'Config',
    EMULATOR = 'Emulator',
    TEST_SUIT = 'Test Suite',
    ANALYSTICS = 'Observability',
    CONVERSATION = 'Conversations'
}

export enum TestSuitSubTabs {
    TEST_CASES = 'testCases',
    TEST_CASE_EXECUTION = 'testCaseExecution'
}

export enum TestSuitSubTabTitles {
    TEST_CASES = 'Test Cases',
    TEST_CASE_EXECUTION = 'Test Case Execution'
}

export const CONSULT_BOT_TABS: TabConfig[] = [
    {
        key: ConsultBotTabs.CONFIG,
        title: ConsultBotTabTitles.CONFIG,
        activeColor: 'border-blue-500 text-blue-600'
    },
    {
        key: ConsultBotTabs.EMULATOR,
        title: ConsultBotTabTitles.EMULATOR,
        activeColor: 'border-blue-500 text-blue-600'
    },
    {
        key: ConsultBotTabs.TEST_SUIT,
        title: ConsultBotTabTitles.TEST_SUIT,
        activeColor: 'border-blue-500 text-blue-600'
    },
    {
        key: ConsultBotTabs.ANALYSTICS,
        title: ConsultBotTabTitles.ANALYSTICS,
        activeColor: 'border-blue-500 text-blue-600'
    },
    {
        key: ConsultBotTabs.CONVERSATION,
        title: ConsultBotTabTitles.CONVERSATION,
        activeColor: 'border-blue-500 text-blue-600'
    }
];

export const TEST_SUIT_SUB_TABS: TabConfig[] = [
    {
        key: TestSuitSubTabs.TEST_CASES,
        title: TestSuitSubTabTitles.TEST_CASES,
        activeColor: 'border-blue-500 text-blue-600'
    },
    {
        key: TestSuitSubTabs.TEST_CASE_EXECUTION,
        title: TestSuitSubTabTitles.TEST_CASE_EXECUTION,
        activeColor: 'border-blue-500 text-blue-600'
    }
];

export const HELP_SECTION_BOT_TABS: TabConfig[] = [
    {
        key: HelpSectionBotTabs.CONFIG,
        title: HelpSectionBotTabTitles.CONFIG,
        activeColor: 'border-blue-500 text-blue-600'
    },
    {
        key: HelpSectionBotTabs.EMULATOR,
        title: HelpSectionBotTabTitles.EMULATOR,
        activeColor: 'border-blue-500 text-blue-600'
    },
    {
        key: HelpSectionBotTabs.TEST_SUIT,
        title: HelpSectionBotTabTitles.TEST_SUIT,
        activeColor: 'border-blue-500 text-blue-600'
    },
    {
        key: HelpSectionBotTabs.ANALYSTICS,
        title: HelpSectionBotTabTitles.ANALYSTICS,
        activeColor: 'border-blue-500 text-blue-600'
    },
    {
        key: HelpSectionBotTabs.CONVERSATION,
        title: HelpSectionBotTabTitles.CONVERSATION,
        activeColor: 'border-blue-500 text-blue-600'
    }
]; 