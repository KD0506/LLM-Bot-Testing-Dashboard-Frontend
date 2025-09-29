"use client"

import React, { useState, useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import { marked } from 'marked';

interface Message {
    role: 'user' | 'agent';
    content: string;
}

interface SessionMetadata {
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
    event_timestamp: number;
}

interface TokenInfo {
    _id?: string;
    total_prompt_tokens?: number;
    total_completion_tokens?: number;
    total_tokens?: number;
    total_cost?: number;
}

const HelpSectionChatTab: React.FC = () => {
    const [environment, setEnvironment] = useState('wss://media-pp.apollo247.in/media');
    const [orderStatus, setOrderStatus] = useState('');
    const [sessionMetadata, setSessionMetadata] = useState<SessionMetadata | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [messageInput, setMessageInput] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [isWaiting, setIsWaiting] = useState(false);
    const [conversationHistory, setConversationHistory] = useState<any[]>([]);
    const [tokenInfo, setTokenInfo] = useState<TokenInfo>({});
    const [exchangeRate, setExchangeRate] = useState(83);
    const [disabledOptions, setDisabledOptions] = useState<Set<string>>(new Set());
    const [showMessageForm, setShowMessageForm] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [showExportMenu, setShowExportMenu] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messagesDivRef = useRef<HTMLDivElement>(null);

    // Fetch exchange rate on component mount
    useEffect(() => {
        fetchExchangeRate();
    }, []);

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const fetchExchangeRate = async () => {
        try {
            const response = await fetch('https://open.er-api.com/v6/latest/USD');
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            
            const data = await response.json();
            if (data.rates && data.rates.INR) {
                setExchangeRate(data.rates.INR);
                console.log(`Exchange rate fetched: 1 USD = ${data.rates.INR} INR`);
            }
        } catch (error) {
            console.error('Error fetching exchange rate:', error);
            // Keep default fallback rate of 83
        }
    };

    const callMockOrderAPI = async (orderStatus: string) => {
        const basePayload = {
            orderId: "ORD-001",
            customerName: "John Doe",
            items: [
                {
                    productId: "PROD-001",
                    productName: "Vitamin D3 Supplements",
                    quantity: 2,
                    price: 25.99
                },
                {
                    productId: "PROD-002",
                    productName: "Omega-3 Fish Oil",
                    quantity: 1,
                    price: 34.99
                }
            ],
            orderDate: "2024-01-15T10:30:00Z",
            deliveryAddress: "123 Main St, City, State 12345",
            payment_details: {
                paymentMethod: "credit_card",
                cardNumber: "**** **** **** 1234",
                paymentStatus: "success",
                discountApplied: true,
                discountAmount: 10,
                amount_paid: 86.97
            }
        };

        if (orderStatus === 'delivered') {
            (basePayload as any).status = 'delivered';
        } else if (orderStatus === 'on_hold') {
            (basePayload as any).status = 'on_hold';
            (basePayload as any).on_hold_reason = 'invalid_prescription';
        }

        try {
            console.log('Calling mock order API with payload:', basePayload);
            
            const response = await fetch('http://localhost:3000/mock/order_details', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(basePayload)
            });

            if (!response.ok) {
                throw new Error(`Mock API call failed: ${response.status} ${response.statusText}`);
            }

            const result = await response.json();
            console.log('Mock API response:', result);
            
            // Show success message
            setMessages(prev => [...prev, {
                role: 'agent',
                content: `✅ Mock order data configured for status: ${orderStatus}`
            }]);
            
        } catch (error: unknown) {
            console.error('Error calling mock API:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            setMessages(prev => [...prev, {
                role: 'agent',
                content: `⚠️ Failed to configure mock data: ${errorMessage}`
            }]);
            throw error;
        }
    };

    const handleConnect = async () => {
        if (!orderStatus) {
            alert('Please select an order status');
            return;
        }

        setIsConnecting(true);
        
        try {
            // Call mock API
            await callMockOrderAPI(orderStatus);

            // Generate session metadata
            const metadata: SessionMetadata = {
                ivr_data: {
                    customer_number: '+919666750589',
                    session_id: 'TST_' + new Date().getTime(),
                    mode: 'chat',
                    client: 'support-bot-emulator',
                    patient_age: '32',
                    patient_name: 'Kamesh',
                    cust_location: {
                        latitude: 17.53088,
                        longitude: 78.3613952,
                    },
                },
                event_timestamp: Date.now()
            };

            setSessionMetadata(metadata);
            setIsConnected(true);
            setShowMessageForm(true);
            setMessages(prev => [...prev, {
                role: 'agent',
                content: `Connected. Mock order data set for status: ${orderStatus}`
            }]);

        } catch (error) {
            console.error('Error during connection:', error);
            alert('Connection failed. Please check console for details.');
        } finally {
            setIsConnecting(false);
        }
    };

    const sendDialogflowRequest = async (message: string, sessionId: string) => {
        const url = `https://dialogflow.cloud.google.com/v1/cx/locations/asia-southeast1/integrations/messenger/webhook/projects/ap247-np-comm-qaservices/agents/84f2c781-d6b8-4385-aeb7-1115c7c75f45/sessions/${sessionId}`;

        const payload = {
            queryInput: {
                text: {
                    text: message,
                },
                languageCode: 'en',
            },
            queryParams: {
                channel: 'DF_MESSENGER',
            },
        };

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Cookie: 'NID=525=UfG7C0tHqy6EbckkkRhcGJiTr1-Hj55Fq6X3hRL2wqJh0uakmabop6E1LgtHVzwbFQPPwxDGa4QGVz_mLTqAM3VmZnj40oKjf_H_tc2Ma6t9Us-scKJlpyfbfSd06byajGreBnicPD_OeDfBOL96wO3A7iHwhE8sREHClZ8HALtH9bPP64SunnFaLOOLcwSy9w',
                },
                body: JSON.stringify(payload),
                credentials: 'include',
            });

            if (!response.ok) {
                throw new Error(`HTTP error ${response.status}`);
            }

            const dataText = await response.text();
            const data = JSON.parse(dataText.replace(")]}'", ""));
            console.log('Response from Dialogflow:', data);
            return data;
            
        } catch (error) {
            console.error('Fetch error:', error);
            throw error;
        }
    };

    const updateTokensFromAPI = async () => {
        if (!sessionMetadata?.ivr_data?.session_id) {
            return;
        }

        try {
            // Use specific backend URL for token info API
            const tokenBackendUrl = process.env.NEXT_PUBLIC_TOKEN_BACKEND_URL || 'http://localhost:5010';
            const sessionId = sessionMetadata.ivr_data.session_id;
            const apiUrl = `${tokenBackendUrl}/general/getTokenInfo/${sessionId}`;
            
            const response = await fetch(apiUrl, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            
            if (!response.ok) {
                console.warn(`Failed to fetch token info: ${response.status} ${response.statusText}`);
                return;
            }
            
            const tokenData = await response.json();
            setTokenInfo(tokenData);
            
        } catch (error) {
            console.error('Error updating token info:', error);
        }
    };

    const renderMessageContent = (content: string, messageIndex: number) => {
        // Check if response contains options in the specified format
        const optionRegex = /\n\s*-\s*<option>(.*?)<\/option>/g;
        const optionLlmRegex = /<option_llm>(.*?)<\/option_llm>/g;
        const optionsMatches = [...content.matchAll(optionRegex)];
        const optionLlmMatches = [...content.matchAll(optionLlmRegex)];
        
        if (optionsMatches.length > 0 || optionLlmMatches.length > 0) {
            // Split the response into text and options
            let textBeforeOptions = content;
            if (optionsMatches.length > 0) {
                textBeforeOptions = content.split(/\n\s*-\s*<option>/)[0];
            }
            if (optionLlmMatches.length > 0) {
                textBeforeOptions = textBeforeOptions.split(/<option_llm>/)[0];
            }
            
            return (
                <div>
                    <div 
                        className="mb-2"
                        dangerouslySetInnerHTML={{ 
                            __html: marked.parse(textBeforeOptions) 
                        }}
                    />
                    <div className="flex flex-col gap-2">
                        {/* Handle regular options */}
                        {optionsMatches.map((match, index) => {
                            const optionText = match[1];
                            const optionKey = `option-${messageIndex}-${index}`;
                            const isDisabled = disabledOptions.has(optionKey);
                            return (
                                <button
                                    key={optionKey}
                                    onClick={() => handleOptionClick(optionText, messageIndex)}
                                    disabled={isDisabled}
                                    className={`p-2 border rounded text-left text-sm transition-colors ${
                                        isDisabled 
                                            ? 'bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed opacity-50' 
                                            : 'bg-gray-50 border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white'
                                    }`}
                                    style={isDisabled ? { pointerEvents: 'none' } : {}}
                                >
                                    {optionText}
                                </button>
                            );
                        })}
                        
                        {/* Handle option_llm options */}
                        {optionLlmMatches.map((match, index) => {
                            const optionText = match[1];
                            const optionKey = `option-llm-${messageIndex}-${index}`;
                            const isDisabled = disabledOptions.has(optionKey);
                            return (
                                <button
                                    key={optionKey}
                                    onClick={() => handleOptionClick(optionText, messageIndex)}
                                    disabled={isDisabled}
                                    className={`p-2 border rounded text-left text-sm transition-colors ${
                                        isDisabled 
                                            ? 'bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed opacity-50' 
                                            : 'bg-gray-50 border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white'
                                    }`}
                                    style={isDisabled ? { pointerEvents: 'none' } : {}}
                                >
                                    {optionText}
                                </button>
                            );
                        })}
                    </div>
                </div>
            );
        }
        
        // No options found, display normally
        return (
            <div 
                dangerouslySetInnerHTML={{ 
                    __html: marked.parse(content) 
                }}
            />
        );
    };

    const handleOptionClick = async (optionText: string, messageIndex: number) => {
        // Disable all options in the current message
        setDisabledOptions(prev => {
            const newDisabled = new Set(prev);
            // Find all options in this message and disable them
            const optionRegex = /\n\s*-\s*<option>(.*?)<\/option>/g;
            const optionLlmRegex = /<option_llm>(.*?)<\/option_llm>/g;
            const currentMessage = messages[messageIndex];
            if (currentMessage) {
                const optionsMatches = [...currentMessage.content.matchAll(optionRegex)];
                const optionLlmMatches = [...currentMessage.content.matchAll(optionLlmRegex)];
                
                optionsMatches.forEach((_, index) => {
                    newDisabled.add(`option-${messageIndex}-${index}`);
                });
                optionLlmMatches.forEach((_, index) => {
                    newDisabled.add(`option-llm-${messageIndex}-${index}`);
                });
            }
            return newDisabled;
        });

        // Special handling for "other" option
        if (optionText.toLowerCase() === 'other') {
            // Enable the input form without sending "other" as a message
            setShowMessageForm(true);
            // Manually scroll to bottom when "other" is clicked
            setTimeout(() => {
                if (messagesEndRef.current) {
                    messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
                }
            }, 100);
            return;
        }

        // Add user message
        setMessages(prev => [...prev, {
            role: 'user',
            content: optionText
        }]);

        // Send the option as a message
        await handleSendMessage(optionText);
    };

    const handleSendMessage = async (messageToSend: string) => {
        if (!messageToSend || !sessionMetadata) return;

        setIsWaiting(true);
        
        try {
            const sessionId = sessionMetadata.ivr_data.session_id;
            const response = await sendDialogflowRequest(messageToSend, sessionId);
            const cleanedResponse = response?.queryResult?.responseMessages[0]?.text?.text[0] || "Something went wrong";
            
            // Update token info
            await updateTokensFromAPI();
            
            // Store in conversation history
            setConversationHistory(prev => [
                ...prev,
                { role: 'user', content: messageToSend },
                { role: 'agent', content: cleanedResponse }
            ]);

            // Add agent response
            setMessages(prev => [...prev, {
                role: 'agent',
                content: cleanedResponse
            }]);

            // Control message form visibility based on response content
            const optionRegex = /\n\s*-\s*<option>(.*?)<\/option>/g;
            const optionLlmRegex = /<option_llm>(.*?)<\/option_llm>/g;
            const optionsMatches = [...cleanedResponse.matchAll(optionRegex)];
            const optionLlmMatches = [...cleanedResponse.matchAll(optionLlmRegex)];
            
            if (optionsMatches.length > 0 || optionLlmMatches.length > 0) {
                // Hide form only for regular options, keep open for option_llm
                if (optionsMatches.length > 0 && optionLlmMatches.length === 0) {
                    setShowMessageForm(false);
                } else {
                    setShowMessageForm(true);
                }
            } else {
                // No options found, ensure input form is enabled
                setShowMessageForm(true);
            }

        } catch (error) {
            console.error('API Error:', error);
            setMessages(prev => [...prev, {
                role: 'agent',
                content: 'Error occurred.'
            }]);
        } finally {
            setIsWaiting(false);
        }
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!messageInput.trim() || !sessionMetadata) return;

        // Disable any visible option buttons when sending a message from input
        setDisabledOptions(prev => {
            const newDisabled = new Set(prev);
            messages.forEach((msg, msgIndex) => {
                if (msg.role === 'agent') {
                    const optionRegex = /\n\s*-\s*<option>(.*?)<\/option>/g;
                    const optionLlmRegex = /<option_llm>(.*?)<\/option_llm>/g;
                    const optionsMatches = [...msg.content.matchAll(optionRegex)];
                    const optionLlmMatches = [...msg.content.matchAll(optionLlmRegex)];
                    
                    optionsMatches.forEach((_, index) => {
                        newDisabled.add(`option-${msgIndex}-${index}`);
                    });
                    optionLlmMatches.forEach((_, index) => {
                        newDisabled.add(`option-llm-${msgIndex}-${index}`);
                    });
                }
            });
            return newDisabled;
        });

        // Add user message
        setMessages(prev => [...prev, {
            role: 'user',
            content: messageInput
        }]);

        const currentInput = messageInput;
        setMessageInput('');
        
        await handleSendMessage(currentInput);
    };

    const exportJSON = () => {
        const dataStr = 'data:text/json;charset=utf-8,' + 
            encodeURIComponent(JSON.stringify(conversationHistory, null, 2));
        const dlAnchorElem = document.createElement('a');
        dlAnchorElem.setAttribute('href', dataStr);
        dlAnchorElem.setAttribute('download', 'conversation_history.json');
        dlAnchorElem.click();
    };

    const exportImage = () => {
        if (!messagesDivRef.current) return;
        
        // Save original styles
        const originalHeight = messagesDivRef.current.style.height;
        const originalOverflow = messagesDivRef.current.style.overflowY;

        // Expand to fit all content
        messagesDivRef.current.style.height = 'auto';
        messagesDivRef.current.style.overflowY = 'visible';

        // Wait for the browser to reflow, then capture
        setTimeout(() => {
            if (messagesDivRef.current) {
                html2canvas(messagesDivRef.current).then((canvas) => {
                    // Restore original styles
                    if (messagesDivRef.current) {
                        messagesDivRef.current.style.height = originalHeight;
                        messagesDivRef.current.style.overflowY = originalOverflow;
                    }

                    const link = document.createElement('a');
                    link.download = 'conversation_history.png';
                    link.href = canvas.toDataURL();
                    link.click();
                }).catch((error: unknown) => {
                    console.error('Error capturing image:', error);
                    alert('Failed to export image');
                    
                    // Restore original styles on error
                    if (messagesDivRef.current) {
                        messagesDivRef.current.style.height = originalHeight;
                        messagesDivRef.current.style.overflowY = originalOverflow;
                    }
                });
            }
        }, 100);
    };

    const refreshTokenInfo = async () => {
        if (!sessionMetadata?.ivr_data?.session_id) {
            alert('Please connect first to get session information');
            return;
        }
        
        setIsRefreshing(true);
        
        try {
            await updateTokensFromAPI();
            
            // Brief delay to show completion state
            setTimeout(() => {
                setIsRefreshing(false);
            }, 500);
            
        } catch (error) {
            console.error('Error refreshing tokens:', error);
            setIsRefreshing(false);
        }
    };

    return (
        <div className="flex flex-col xl:flex-row gap-6 max-w-full mx-auto px-4 sm:px-6 lg:px-12">
            {/* Connection Panel */}
            <div className="w-full xl:w-[400px] p-6 border border-gray-200 rounded-xl shadow-lg bg-white h-fit">
                <div className="mb-6">
                    <label className="block mb-3 text-sm font-semibold text-gray-700">Environment</label>
                    <select 
                        value={environment}
                        onChange={(e) => setEnvironment(e.target.value)}
                        className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 bg-white text-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 hover:border-gray-300"
                    >
                        <option value="">Select Environment</option>
                        <option value="wss://media-pp.apollo247.in/media">🔧 Perf</option>
                        <option value="wss://media.apollo247.in/media">🚀 Prod</option>
                    </select>
                </div>

                <div className="mb-6">
                    <label className="block mb-3 text-sm font-semibold text-gray-700">Order Status</label>
                    <select 
                        value={orderStatus}
                        onChange={(e) => setOrderStatus(e.target.value)}
                        className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 bg-white text-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 hover:border-gray-300"
                    >
                        <option value="">Select Order Status</option>
                        <option value="delivered">📦 Delivered</option>
                        <option value="on_hold">⏸️ On Hold</option>
                    </select>
                </div>

                <div className="flex justify-center">
                    <button
                        onClick={handleConnect}
                        disabled={!orderStatus || isConnecting}
                        className={`px-8 py-3 rounded-lg text-white font-semibold w-44 transition-all duration-200 shadow-md ${
                            !orderStatus || isConnecting
                                ? 'bg-gray-400 cursor-not-allowed opacity-60'
                                : 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 hover:shadow-lg hover:scale-105 active:scale-95'
                        }`}
                    >
                        {isConnecting ? (
                            <div className="flex items-center justify-center">
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Connecting...
                            </div>
                        ) : (
                            'Connect'
                        )}
                    </button>
                </div>
            </div>

            {/* Chat Panel */}
            <div className="w-full xl:w-[630px] h-[620px] flex flex-col border border-gray-200 rounded-xl shadow-lg bg-white overflow-hidden relative">
                {/* Export Menu - Floating */}
                {isConnected && (
                    <div className="absolute top-3 right-3 z-10">
                        <div className="relative">
                            <button 
                                onClick={() => setShowExportMenu(!showExportMenu)}
                                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white/80 rounded-lg transition-all duration-200 backdrop-blur-sm"
                                title="Export options"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                                </svg>
                            </button>
                            
                            {showExportMenu && (
                                <>
                                    <div
                                        className="fixed inset-0 z-10"
                                        onClick={() => setShowExportMenu(false)}
                                    />
                                    <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-20 overflow-hidden">
                                        <button 
                                            onClick={() => {
                                                exportJSON();
                                                setShowExportMenu(false);
                                            }}
                                            className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors flex items-center space-x-2"
                                        >
                                            <span>📄</span>
                                            <span>Export JSON</span>
                                        </button>
                                        <button 
                                            onClick={() => {
                                                exportImage();
                                                setShowExportMenu(false);
                                            }}
                                            className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors flex items-center space-x-2"
                                        >
                                            <span>🖼️</span>
                                            <span>Export Image</span>
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                <div
                    ref={messagesDivRef}
                    className="flex-1 overflow-y-auto p-4 bg-gradient-to-b from-gray-50 to-white flex flex-col"
                >
                    {messages.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center">
                            <div className="text-center">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                    </svg>
                                </div>
                                <p className="text-gray-500 font-medium">Connect to start chatting</p>
                            </div>
                        </div>
                    ) : (
                        messages.map((msg, i) => (
                            <div
                                key={i}
                                className={`message p-3 rounded-xl mb-3 max-w-[80%] shadow-sm transition-all duration-200 ${
                                    msg.role === 'user'
                                        ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white self-end hover:shadow-md'
                                        : 'bg-white border border-gray-200 text-gray-800 self-start hover:shadow-md'
                                }`}
                            >
                                {msg.role === 'user' ? msg.content : renderMessageContent(msg.content, i)}
                            </div>
                        ))
                    )}
                    {isWaiting && (
                        <div className="bg-white border border-gray-200 text-gray-600 p-3 rounded-xl mb-3 max-w-[80%] self-start shadow-sm">
                            <div className="flex items-center space-x-2">
                                <div className="flex space-x-1">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                </div>
                                <span className="text-sm font-medium">Bot is thinking...</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {isConnected && showMessageForm && (
                    <div className="p-4 bg-white border-t border-gray-200 flex-shrink-0">
                        <form onSubmit={handleFormSubmit} className="flex gap-3">
                            <input
                                type="text"
                                value={messageInput}
                                onChange={(e) => setMessageInput(e.target.value)}
                                className="flex-1 border-2 border-gray-200 rounded-lg px-4 py-3 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 hover:border-gray-300"
                                placeholder="Type your message..."
                                required
                            />
                            <button
                                type="submit"
                                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200 hover:shadow-lg active:scale-95"
                            >
                                Send
                            </button>
                        </form>
                    </div>
                )}
            </div>

            {/* Token Panel */}
            <div className="w-full xl:w-[200px] p-5 border border-gray-200 rounded-xl bg-gradient-to-b from-white to-gray-50 shadow-lg h-fit">
                <div className="flex items-center justify-between mb-5">
                    <h3 className="text-sm font-bold text-gray-800 border-b-2 border-blue-500 pb-2">LLM Analytics</h3>
                    <button
                        onClick={refreshTokenInfo}
                        disabled={isRefreshing}
                        className={`text-sm transition-all duration-200 p-2 rounded-lg ${
                            isRefreshing 
                                ? 'text-gray-400 cursor-not-allowed' 
                                : 'text-green-600 hover:text-green-800 hover:bg-green-50'
                        }`}
                        title={isRefreshing ? "Refreshing..." : "Refresh analytics"}
                    >
                        {isRefreshing ? (
                            <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                        ) : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                        )}
                    </button>
                </div>

                {tokenInfo._id && (
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-3 rounded-lg mb-4 text-xs text-blue-800 text-center border border-blue-200">
                        <div className="font-semibold">Active Model</div>
                        <div className="font-bold">{tokenInfo._id}</div>
                    </div>
                )}

                <div className="space-y-3 text-sm">
                    <div className="flex justify-between items-center py-2 border-b border-gray-200 hover:bg-gray-50 px-2 rounded transition-colors">
                        <span className="text-gray-600 font-medium">Input Tokens:</span>
                        <span className="font-bold text-gray-800">{tokenInfo.total_prompt_tokens || '-'}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-200 hover:bg-gray-50 px-2 rounded transition-colors">
                        <span className="text-gray-600 font-medium">Completion:</span>
                        <span className="font-bold text-gray-800">{tokenInfo.total_completion_tokens || '-'}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-200 hover:bg-gray-50 px-2 rounded transition-colors">
                        <span className="text-gray-600 font-medium">Total Tokens:</span>
                        <span className="font-bold text-gray-800">{tokenInfo.total_tokens || '-'}</span>
                    </div>
                </div>

                <div className="bg-gradient-to-r from-orange-50 to-red-50 p-4 rounded-lg mt-4 border-l-4 border-orange-500 shadow-sm">
                    <div className="text-xs text-orange-700 mb-2 font-semibold">Total Cost</div>
                    <div className="text-lg font-bold text-red-600">
                        ₹{tokenInfo.total_cost ? (tokenInfo.total_cost * exchangeRate).toFixed(4) : '0.00'}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                        ${tokenInfo.total_cost ? tokenInfo.total_cost.toFixed(6) : '0.00'} USD
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HelpSectionChatTab; 