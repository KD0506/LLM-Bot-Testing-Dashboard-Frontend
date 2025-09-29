// Application Constants
export const APP_NAME = 'Apollo 247';
export const APP_TITLE = 'Bot Services';
export const APP_SUBTITLE = 'Choose a bot service to get started';

export const PAGE_TITLES = {
    CONSULT_BOT: 'Consult Bot',
    HELP_SECTION_BOT: 'Help Section Bot',
    HOME: 'Home'
}

export const BUTTON_LABELS = {
    CONNECT: 'Connect',
    SEND: 'Send',
    EXPORT_JSON: 'Export as JSON',
    EXPORT_IMAGE: 'Export as Image',
    START_CHAT: 'Start Chat',
    SUBMIT_TICKET: 'Submit Ticket',
    HOME: 'Home'
}

export const MESSAGES = {
    CONNECTED: 'Connected. Metadata loaded.',
    WAITING: 'Waiting...',
    INVALID_JSON: 'Invalid JSON metadata.',
    ERROR_OCCURRED: 'Error occurred.',
    CONSULT_BOT_API_ERROR: 'ConsultBot API Error:',
    TYPE_MESSAGE: 'Type your message...'
}

export const DEFAULT_METADATA = {
    ivr_data: {
        customer_number: '+919666750589',
        session_id: 'TST_',
        mode: 'chat',
        client: 'ask_apollo',
        patient_age: '32',
        patient_name: 'Kamesh',
        cust_location: {
            latitude: 17.53088,
            longitude: 78.3613952
        }
    }
}

export const API_CONFIG = {
    METHOD: 'POST',
    HEADERS: {
        'Content-Type': 'application/json'
    },
    UTF8: 'utf-8',
    DATA_PREFIX: 'data:',
    DATA_REGEX: /^data:\s?/
}

export const EXPORT_CONFIG = {
    JSON: {
        MIME_TYPE: 'data:text/json;charset=utf-8,',
        FILENAME: 'conversation_history.json'
    },
    IMAGE: {
        FILENAME: 'conversation_screenshot.png'
    }
}

export const UI_DIMENSIONS = {
    CHAT_PANEL_WIDTH: 530,
    CHAT_PANEL_HEIGHT: 640,
    CONNECTION_PANEL_WIDTH: 500,
    CONNECTION_PANEL_HEIGHT: 640,
    HEADER_HEIGHT: 64,
    TEXTAREA_ROWS: 14,
    LOGO_SIZE: 100
}

export const FORM_LABELS = {
    SELECT_ENVIRONMENT: 'Select Environment',
    METADATA: 'Metadata',
    PERF_OPTION: '🔧 Perf'
}

export const TAB_CONTENT = {
    TEST_CASES: {
        TITLE: 'Test Cases',
        DESCRIPTION: 'Test cases functionality will be implemented here.',
    },
    TEST_CASE_EXECUTION: {
        TITLE: 'Test Case Execution',
        DESCRIPTION: 'Test case execution functionality will be implemented here.',
    },
    FAQ: {
        TITLE: 'Frequently Asked Questions',
        DESCRIPTION: 'FAQ functionality will be implemented here.',
    },
    SUPPORT: {
        TITLE: 'Support Center',
        DESCRIPTION: 'Support functionality will be implemented here.',

    },
}



export const CDN_URLS = {
    APOLLO_LOGO: 'https://images.apollo247.in/images/apollo/apollo247-logo.png',
    APOLLO_LOGO_SVG: 'https://images.apollo247.in/images/apollo/apollo247-logo.svg'
}

export const CSS_CLASSES = {
    CONTAINER: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
    BUTTON_PRIMARY: 'bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded',
    BUTTON_SECONDARY: 'bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded',
    CARD: 'bg-white rounded-lg shadow-sm border border-gray-200 p-6',
    INPUT: 'w-full border border-gray-200 rounded px-3 py-2',
    TEXTAREA: 'w-full border border-gray-200 rounded px-3 py-2 font-mono text-sm'
}
