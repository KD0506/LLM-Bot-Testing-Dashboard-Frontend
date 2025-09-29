"use client"

import React, { useState, useRef, useEffect } from 'react';
import { exportImage, exportJSON, scrollToBottom, getDefaultMetadata, validateAndParseMetadata } from '../../helpers/utils';
import { consultBotService } from '../../../services/consultBotService';
import { Message } from '@/types';

const ChatTab: React.FC = () => {
    const [metadata, setMetadata] = useState<any>(null);
    const [input, setInput] = useState('');
    const [chatInput, setChatInput] = useState('');
    const [connected, setConnected] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messagesDivRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const defaultMetadata = getDefaultMetadata();
        const json = JSON.stringify(defaultMetadata, null, 4);
        setInput(json);
    }, []);

    useEffect(() => {
        // Only scroll to bottom if there are messages
        if (messages.length > 0) {
            scrollToBottom(messagesEndRef);
        }
    }, [messages]);

    const handleConnect = () => {
        const result = validateAndParseMetadata(input);
        if (result.success) {
            setMetadata(result.data);
            setConnected(true);
            setMessages(prev => [
                ...prev,
                { role: 'agent', content: 'Connected. Metadata loaded.' }
            ]);
        } else {
            alert(result.error);
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim() || !metadata) return;

        setMessages(prev => [...prev, { role: 'user', content: chatInput }]);

        const payload = {
            prompt: chatInput,
            ivr_data: metadata.ivr_data
        };

        setMessages(prev => [...prev, { role: 'agent', content: 'Waiting...' }]);
        setChatInput('');

        await consultBotService.sendMessage(payload, {
            onChunk: (content: string) => {
                setMessages(prev => {
                    const last = [...prev];
                    last[last.length - 1] = { role: 'agent', content };
                    return last;
                });
            },
            onComplete: (finalContent: string) => {
                setMessages(prev => {
                    const last = [...prev];
                    last[last.length - 1] = { role: 'agent', content: finalContent };
                    return last;
                });
            },
            onError: (error: string) => {
                setMessages(prev => {
                    const last = [...prev];
                    last[last.length - 1] = { role: 'agent', content: error };
                    return last;
                });
            }
        });
    };

    return (
        <div className="flex flex-col lg:flex-row gap-6 max-w-full mx-auto px-4 sm:px-6 lg:px-12">
            {/* Connection Panel */}
            <div className="w-full lg:w-[500px] h-[640px] p-4 border border-gray-200 rounded-md">
                <div className="mb-4">
                    <label className="block mb-2 text-sm font-medium text-gray-600">Select Environment</label>
                    <select className="w-full border border-gray-300 rounded px-3 py-2" defaultValue="wss://media-pp.apollo247.in/media">
                        <option>🔧 Perf</option>
                    </select>
                </div>
                <label className="block mb-2 text-sm font-medium text-gray-600">Metadata</label>
                <textarea
                    className="w-full border border-gray-200 rounded px-3 py-2 font-mono text-sm"
                    rows={14}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                />
                <div className="flex justify-center">
                    <button
                        onClick={handleConnect}
                        className="mt-4 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded w-40"
                    >
                        Connect
                    </button>
                </div>
            </div>

            {/* Chat Panel */}
            <div className="w-full lg:w-[530px] h-[640px] flex flex-col border border-gray-200 rounded-md shadow-sm p-4">
                {connected && (
                    <div className="mb-2 flex gap-3">
                        <button onClick={() => exportJSON(messages)} className="text-sm border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white px-3 py-1 rounded">
                            Export as JSON
                        </button>
                        <button onClick={() => exportImage(messagesDivRef)} className="text-sm border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white px-3 py-1 rounded">
                            Export as Image
                        </button>
                    </div>
                )}
                <div
                    ref={messagesDivRef}
                    className="flex-1 overflow-y-auto border border-gray-100 p-3 bg-white flex flex-col text-sm"
                >
                    {messages.map((msg, i) => (
                        <div
                            key={i}
                            className={`message p-2 rounded-md mb-2 max-w-[80%] whitespace-pre-wrap text-left ${msg.role === 'user'
                                ? 'bg-blue-500 text-white self-end'
                                : 'bg-gray-100 text-gray-800 self-start'
                                }`}
                            dangerouslySetInnerHTML={{ __html: msg.content }}
                        />
                    ))}
                    <div ref={messagesEndRef} />
                </div>
                {connected && (
                    <form onSubmit={handleSend} className="mt-2 flex">
                        <input
                            type="text"
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            className="flex-1 border border-gray-200 rounded px-3 py-2 text-sm"
                            placeholder="Type your message..."
                        />
                        <button
                            type="submit"
                            className="ml-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                        >
                            Send
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ChatTab; 