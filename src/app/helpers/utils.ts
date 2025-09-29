import html2canvas from "html2canvas";
import { Message } from "../../types";
import { EXPORT_CONFIG, DEFAULT_METADATA, MESSAGES } from "./constants";

export const exportJSON = (messages: Message[]) => {
    const dataStr = EXPORT_CONFIG.JSON.MIME_TYPE + encodeURIComponent(JSON.stringify(messages, null, 2));
    const anchor = document.createElement('a');
    anchor.href = dataStr;
    anchor.download = EXPORT_CONFIG.JSON.FILENAME;
    anchor.click();
};

export const exportImage = async (messagesDivRef: any) => {
    if (!messagesDivRef.current) return;

    const canvas = await html2canvas(messagesDivRef.current);
    const link = document.createElement("a");
    link.download = "conversation_history.png";
    link.href = canvas.toDataURL();
    link.click();
};

export const scrollToBottom = (ref: React.RefObject<HTMLDivElement>) => {
    ref.current?.scrollIntoView({ behavior: "smooth" });
};

export const getDefaultMetadata = () => {
    return {
        ivr_data: {
            ...DEFAULT_METADATA.ivr_data,
            session_id: DEFAULT_METADATA.ivr_data.session_id + new Date().getTime(),
        }
    };
};

export const validateAndParseMetadata = (input: string) => {
    try {
        const parsed = JSON.parse(input);
        parsed.event_timestamp = Date.now();
        return { success: true, data: parsed };
    } catch (err) {
        return { success: false, error: MESSAGES.INVALID_JSON };
    }
};