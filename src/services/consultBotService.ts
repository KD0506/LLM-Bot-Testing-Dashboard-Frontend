import { marked } from 'marked';
import { Message, ConsultBotPayload, StreamResponse } from '../types';
import { API_CONFIG, MESSAGES } from '../app/helpers/constants';

export const consultBotService = {
    async sendMessage(payload: ConsultBotPayload, callbacks: StreamResponse): Promise<void> {
        try {
            const response = await fetch(`${process.env['NEXT_PUBLIC_CONSULT_BOT_API_HOST']}`, {
                method: API_CONFIG.METHOD,
                headers: API_CONFIG.HEADERS,
                body: JSON.stringify(payload)
            });

            const reader = response.body?.getReader();
            const decoder = new TextDecoder(API_CONFIG.UTF8);
            let rawStream = '';

            let done = false;
            while (!done && reader) {
                const { value, done: doneReading } = await reader.read();
                done = doneReading;
                const chunk = decoder.decode(value || new Uint8Array(), { stream: true });
                rawStream += chunk;

                // Live update callback
                callbacks.onChunk(marked.parseInline(rawStream) as string);
            }

            // Process final response
            const cleaned = rawStream
                .split('\n')
                .map(line => line.replace(API_CONFIG.DATA_REGEX, ''))
                .join('\n');

            callbacks.onComplete(marked.parseInline(cleaned) as string);
        } catch (err) {
            console.error(MESSAGES.CONSULT_BOT_API_ERROR, err);
            callbacks.onError(MESSAGES.ERROR_OCCURRED);
        }
    }
}; 