export type Message = {
    role: 'user' | 'agent';
    content: string;
};

export interface ConsultBotPayload {
    prompt: string;
    ivr_data: any;
}

export interface StreamResponse {
    onChunk: (content: string) => void;
    onComplete: (finalContent: string) => void;
    onError: (error: string) => void;
}

export interface BotConfig {
    key: string;
    title: string;
    route: string;
    bgColor: string;
    hoverColor: string;
    description: string;
    icon: string;
}

export interface TabConfig {
    key: string;
    title: string;
    activeColor: string;
}

export interface HeaderProps {
    title?: string;
    showBackButton?: boolean;
}

export interface TabButtonProps {
    tab: TabConfig;
    isActive: boolean;
    onClick: (key: string) => void;
}

export interface MetadataValidationResult {
    success: boolean;
    data?: any;
    error?: string;
}

export interface DefaultMetadata {
    ivr_data: {
        customer_number: string;
        session_id: string;
        mode: string;
        client: string;
        patient_age: string;
        patient_name: string;
        cust_location: {
            latitude: number;
            longitude: number;
        };
    };
}

export interface ConsultTestCase {
  summary: string;
  description: string;
  example_conversation: string[];
  groups: string[];
  cAt?: string;
  uAt?: string;
}
