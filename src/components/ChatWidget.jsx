import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FaComments, FaPaperPlane, FaTimes } from 'react-icons/fa'; // Make sure to install react-icons if not already

const ChatWidget = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('ai'); // 'ai' or 'public'
    const [aiMessages, setAiMessages] = useState([]);
    const [publicMessages, setPublicMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const chatBodyRef = useRef(null);

    // Initial welcome message for AI
    useEffect(() => {
        if (aiMessages.length === 0) {
            setAiMessages([{ sender: 'bot', text: 'Hello! I am your AI assistant. How can I help you pick a movie today?' }]);
        }
    }, []);

    // Scroll to bottom functionality
    useEffect(() => {
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [aiMessages, publicMessages, isOpen, activeTab]);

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
        if (!inputMessage.trim()) return;

        if (activeTab === 'ai') {
            // Add user message immediately
            const newUserMsg = { sender: 'user', text: inputMessage };
            setAiMessages(prev => [...prev, newUserMsg]);
            setInputMessage('');

            try {
                // Call API
                const res = await api.post('/api/chat', { message: newUserMsg.text });
                const botMsg = { sender: 'bot', text: res.data.response };
                setAiMessages(prev => [...prev, botMsg]);
            } catch (error) {
                setAiMessages(prev => [...prev, { sender: 'bot', text: 'Sorry, I am having trouble connecting.' }]);
            }

        } else if (activeTab === 'public') {
            try {
                await api.post('/api/public_chat', { message: inputMessage });
                setInputMessage('');
                fetchPublicMessages(); // Refresh immediately
            } catch (error) {
                console.error("Error sending public message", error);
                alert(error.response?.data?.error || "Error sending message");
            }
        }
    };

    if (!user) return null; // Hide if not logged in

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
                            aiMessages.map((msg, idx) => (
                                <div key={idx} style={{
                                    alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                                    maxWidth: '80%', padding: '8px 12px', borderRadius: '15px',
                                    backgroundColor: msg.sender === 'user' ? '#e50914' : '#333',
                                    color: 'white', fontSize: '0.9rem'
                                }}>
                                    <div
                                        dangerouslySetInnerHTML={{ __html: msg.text }}
                                        onClick={(e) => {
                                            if (e.target.tagName === 'SPAN' && e.target.dataset.movie) {
                                                navigate(`/recommend?movie=${encodeURIComponent(e.target.dataset.movie)}`);
                                            }
                                        }}
                                    />
                                </div>
                            ))
                        ) : (
                            publicMessages.map((msg, idx) => {
                                const isMe = msg.username === user.username;
                                return (
                                    <div key={idx} style={{
                                        alignSelf: isMe ? 'flex-end' : 'flex-start',
                                        maxWidth: '80%',
                                        padding: '8px 12px',
                                        borderRadius: '15px',
                                        backgroundColor: isMe ? '#e50914' : '#333',
                                        color: 'white',
                                        fontSize: '0.9rem',
                                        borderBottomRightRadius: isMe ? '0' : '15px',
                                        borderBottomLeftRadius: isMe ? '15px' : '0'
                                    }}>
                                        <div style={{ fontSize: '0.75rem', color: isMe ? '#ffcccc' : '#aaa', fontWeight: 'bold', marginBottom: '4px' }}>
                                            {msg.username}
                                        </div>
                                        <div>{msg.message}</div>
                                        <div style={{ fontSize: '0.7rem', color: isMe ? '#ffcccc' : '#888', textAlign: 'right', marginTop: '4px' }}>
                                            {msg.timestamp}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Input Area */}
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
            )}
        </div>
    );
};

export default ChatWidget;
