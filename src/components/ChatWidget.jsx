import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FaComments, FaPaperPlane, FaTimes, FaRobot } from 'react-icons/fa';

const ChatWidget = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('ai'); // 'ai' or 'public'
    const [aiMessages, setAiMessages] = useState([]);
    const [publicMessages, setPublicMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [showEmptyWarning, setShowEmptyWarning] = useState(false);
    const chatBodyRef = useRef(null);

    // Initial welcome message + Reset on user change for absolute privacy
    useEffect(() => {
        setAiMessages([{ sender: 'bot', text: 'Hello! I am your AI assistant. How can I help you pick a movie today?' }]);
        setPublicMessages([]);
        setIsOpen(false);
    }, [user?.user_id]);

    // Scroll to bottom functionality
    useEffect(() => {
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [aiMessages, publicMessages, isOpen, activeTab, isTyping]);

    // Poll public chat
    useEffect(() => {
        let interval;
        if (isOpen && activeTab === 'public') {
            fetchPublicMessages();
            interval = setInterval(fetchPublicMessages, 3000);
        }
        return () => clearInterval(interval);
    }, [isOpen, activeTab]);

    const fetchPublicMessages = async () => {
        try {
            const res = await api.get('/api/public_chat');
            setPublicMessages(res.data.messages);
        } catch (error) {
            console.error("Error fetching public chat", error);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputMessage.trim()) {
            setShowEmptyWarning(true);
            setTimeout(() => setShowEmptyWarning(false), 2000);
            return;
        }

        if (activeTab === 'ai') {
            const newUserMsg = { sender: 'user', text: inputMessage };
            setAiMessages(prev => [...prev, newUserMsg]);
            setInputMessage('');
            setIsTyping(true);

            try {
                const res = await api.post('/api/chat', { message: newUserMsg.text });
                const botMsg = { sender: 'bot', text: res.data.response };
                setAiMessages(prev => [...prev, botMsg]);
            } catch (error) {
                setAiMessages(prev => [...prev, { sender: 'bot', text: 'Sorry, I am having trouble connecting.' }]);
            } finally {
                setIsTyping(false);
            }

        } else if (activeTab === 'public') {
            try {
                await api.post('/api/public_chat', { message: inputMessage });
                setInputMessage('');
                fetchPublicMessages();
            } catch (error) {
                console.error("Error sending public message", error);
                alert(error.response?.data?.error || "Error sending message");
            }
        }
    };

    if (!user) return null;

    return (
        <div className="chat-widget-container" style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000 }}>
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    style={{
                        width: '60px', height: '60px', borderRadius: '50%',
                        backgroundColor: '#e50914', color: 'white', border: 'none',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '24px', boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
                    }}
                >
                    <FaComments />
                </button>
            )}

            {isOpen && (
                <div style={{
                    width: '350px', height: '500px', backgroundColor: '#1f1f1f',
                    borderRadius: '10px', overflow: 'hidden', display: 'flex', flexDirection: 'column',
                    boxShadow: '0 5px 15px rgba(0,0,0,0.5)', border: '1px solid #333'
                }}>
                    {/* Header */}
                    <div style={{ padding: '10px', backgroundColor: '#141414', borderBottom: '1px solid #333', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h4 style={{ margin: 0, color: 'white' }}>Chat</h4>
                        <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', border: 'none', color: '#999', cursor: 'pointer' }}>
                            <FaTimes />
                        </button>
                    </div>

                    {/* Tabs */}
                    <div style={{ display: 'flex', borderBottom: '1px solid #333' }}>
                        <button
                            onClick={() => setActiveTab('ai')}
                            style={{
                                flex: 1, padding: '10px', border: 'none',
                                backgroundColor: activeTab === 'ai' ? '#2a2a2a' : '#1f1f1f',
                                color: activeTab === 'ai' ? '#e50914' : '#999',
                                cursor: 'pointer', fontWeight: 'bold'
                            }}
                        >
                            AI Chat
                        </button>
                        <button
                            onClick={() => setActiveTab('public')}
                            style={{
                                flex: 1, padding: '10px', border: 'none',
                                backgroundColor: activeTab === 'public' ? '#2a2a2a' : '#1f1f1f',
                                color: activeTab === 'public' ? '#e50914' : '#999',
                                cursor: 'pointer', fontWeight: 'bold'
                            }}
                        >
                            Public Chat
                        </button>
                    </div>

                    {/* Chat Body */}
                    <div ref={chatBodyRef} style={{ flex: 1, padding: '15px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {activeTab === 'ai' ? (
                            <>
                                {aiMessages.map((msg, idx) => (
                                    <div key={idx} style={{ display: 'flex', flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: '8px' }}>
                                        {msg.sender === 'bot' && (
                                            <div style={{ backgroundColor: '#e50914', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 2px 5px rgba(0,0,0,0.3)' }}>
                                                <FaRobot size={14} color="white" />
                                            </div>
                                        )}
                                        <div style={{
                                            maxWidth: '75%', padding: '10px 14px', borderRadius: '15px',
                                            backgroundColor: msg.sender === 'user' ? '#e50914' : '#333',
                                            color: 'white', fontSize: '0.9rem',
                                            borderBottomLeftRadius: msg.sender === 'bot' ? '4px' : '15px',
                                            borderBottomRightRadius: msg.sender === 'user' ? '4px' : '15px',
                                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                        }}>
                                            <div
                                                dangerouslySetInnerHTML={{ __html: msg.text }}
                                                onClick={(e) => {
                                                    if (e.target.tagName === 'SPAN' && e.target.dataset.movie) {
                                                        navigate(`/recommend?movie=${encodeURIComponent(e.target.dataset.movie)}`);
                                                    }
                                                }}
                                                style={{ lineHeight: '1.4', wordBreak: 'break-word' }}
                                            />
                                        </div>
                                    </div>
                                ))}
                                {isTyping && (
                                    <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-end', gap: '8px' }}>
                                        <div style={{ backgroundColor: '#e50914', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 2px 5px rgba(0,0,0,0.3)' }}>
                                            <FaRobot size={14} color="white" />
                                        </div>
                                        <div style={{
                                            maxWidth: '75%', padding: '10px 14px', borderRadius: '15px',
                                            backgroundColor: '#333', color: '#b3b3b3', fontSize: '0.9rem',
                                            borderBottomLeftRadius: '4px', fontStyle: 'italic',
                                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                        }}>
                                            Thinking...
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            publicMessages.map((msg, idx) => {
                                const isMe = msg.username === user.username;
                                const initial = msg.username ? msg.username.charAt(0).toUpperCase() : '?';
                                return (
                                    <div key={idx} style={{ 
                                        display: 'flex', 
                                        flexDirection: isMe ? 'row-reverse' : 'row', 
                                        alignItems: 'flex-start', // Align icon with top of bubble
                                        gap: '8px', 
                                        marginBottom: '6px'
                                    }}>
                                        {/* Profile Icon / Avatar */}
                                        <div style={{
                                            width: '28px', 
                                            height: '28px', 
                                            borderRadius: '50%', 
                                            background: isMe ? 'linear-gradient(135deg, #e50914 0%, #a30b11 100%)' : 'linear-gradient(135deg, #333 0%, #555 100%)', 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            justifyContent: 'center',
                                            fontSize: '0.75rem',
                                            fontWeight: 'bold',
                                            color: 'white',
                                            boxShadow: '0 2px 5px rgba(0,0,0,0.3)',
                                            flexShrink: 0,
                                            marginTop: '4px'
                                        }}>
                                            {initial}
                                        </div>

                                        <div style={{
                                            maxWidth: '75%',
                                            padding: '8px 12px',
                                            borderRadius: '15px',
                                            backgroundColor: isMe ? '#e50914' : '#2a2a2a',
                                            color: 'white',
                                            fontSize: '0.85rem',
                                            borderBottomRightRadius: isMe ? '0' : '15px',
                                            borderBottomLeftRadius: isMe ? '15px' : '0',
                                            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                                            border: isMe ? 'none' : '1px solid #333'
                                        }}>
                                            <div style={{ 
                                                fontSize: '0.7rem', 
                                                color: isMe ? '#ffcccc' : '#aaa', 
                                                fontWeight: 'bold', 
                                                marginBottom: '4px',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center'
                                            }}>
                                                <span>{msg.username}</span>
                                            </div>
                                            <div style={{ wordBreak: 'break-word', lineHeight: '1.4' }}>{msg.message}</div>
                                            <div style={{ fontSize: '0.65rem', color: isMe ? '#ffcccc' : '#777', textAlign: 'right', marginTop: '4px' }}>
                                                {msg.timestamp}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Input Area */}
                    <div style={{ position: 'relative' }}>
                        {showEmptyWarning && (
                            <div style={{
                                position: 'absolute',
                                top: '-35px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                backgroundColor: '#e87c03',
                                color: 'white',
                                padding: '4px 12px',
                                borderRadius: '4px',
                                fontSize: '0.75rem',
                                zIndex: 10,
                                whiteSpace: 'nowrap',
                                boxShadow: '0 2px 5px rgba(0,0,0,0.3)'
                            }}>
                                Message cannot be empty
                            </div>
                        )}
                        <form onSubmit={handleSendMessage} style={{ padding: '10px', borderTop: '1px solid #333', display: 'flex' }}>
                            <input
                                type="text"
                                value={inputMessage}
                                onChange={(e) => setInputMessage(e.target.value)}
                                placeholder="Type a message..."
                                style={{
                                    flex: 1, padding: '10px', borderRadius: '20px', border: 'none',
                                    backgroundColor: '#333', color: 'white', outline: 'none'
                                }}
                            />
                            <button type="submit" style={{ marginLeft: '10px', background: 'transparent', border: 'none', color: '#e50914', fontSize: '1.2rem', cursor: 'pointer' }}>
                                <FaPaperPlane />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatWidget;
