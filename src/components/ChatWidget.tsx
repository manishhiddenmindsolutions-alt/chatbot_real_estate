import React, { useState, useEffect, useRef } from 'react';
import { 
  ChevronDown, MessageSquare, Send, 
  Home, Compass, HelpCircle, ArrowRight, 
  User, PhoneCall, Sparkles, Building
} from 'lucide-react';
import { sendMessageToAgent, generateSessionId, type Property } from '../services/agentService';
import { mockProperties, formatPrice } from './PropertyGrid';

interface Message {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: Date;
  properties?: Property[];
}

interface ChatWidgetProps {
  openTrigger: boolean;
  setOpenTrigger: (val: boolean) => void;
  prefilledPrompt: string;
  clearPrefilledPrompt: () => void;
}

type TabType = 'home' | 'messages' | 'listings' | 'help';

export const ChatWidget: React.FC<ChatWidgetProps> = ({
  openTrigger,
  setOpenTrigger,
  prefilledPrompt,
  clearPrefilledPrompt
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('messages');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputVal, setInputVal] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(() => generateSessionId());
  
  // Track revealed owner property IDs
  const [revealedOwners, setRevealedOwners] = useState<string[]>([]);
  
  // Track expanded FAQs
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const streamingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Sync open trigger from parent
  useEffect(() => {
    if (openTrigger) {
      setIsOpen(true);
      setActiveTab('messages');
      setOpenTrigger(false);
    }
  }, [openTrigger, setOpenTrigger]);

  // Sync prefilled prompt (e.g. from Hero or Property Grid cards)
  useEffect(() => {
    if (prefilledPrompt) {
      setIsOpen(true);
      setActiveTab('messages');
      
      // If there's no conversation started, start it first
      if (messages.length === 0) {
        startChat(prefilledPrompt);
      } else {
        handleSend(prefilledPrompt);
      }
      clearPrefilledPrompt();
    }
  }, [prefilledPrompt, clearPrefilledPrompt, messages]);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Cleanup streaming interval on unmount
  useEffect(() => {
    return () => {
      if (streamingIntervalRef.current) {
        clearInterval(streamingIntervalRef.current);
      }
    };
  }, []);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    // Clear any active streaming
    if (streamingIntervalRef.current) {
      clearInterval(streamingIntervalRef.current);
    }

    // Append user message
    const userMsg: Message = {
      id: Math.random().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setInputVal('');
    setIsLoading(true);

    try {
      const response = await sendMessageToAgent(textToSend, sessionId);
      
      // Setup dynamic streaming for a highly premium response feel
      const agentMsgId = Math.random().toString();
      const placeholderMsg: Message = {
        id: agentMsgId,
        sender: 'agent',
        text: '',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, placeholderMsg]);
      setIsLoading(false); // Hide standard loading dots once streaming starts

      const fullText = response.text;
      const words = fullText.split(/(\s+)/); // Retain spaces while splitting words
      let currentWordIndex = 0;
      let accumulatedText = '';

      streamingIntervalRef.current = setInterval(() => {
        if (currentWordIndex < words.length) {
          accumulatedText += words[currentWordIndex];
          currentWordIndex++;
          
          setMessages(prev => prev.map(msg => 
            msg.id === agentMsgId 
              ? { ...msg, text: accumulatedText }
              : msg
          ));
        } else {
          if (streamingIntervalRef.current) {
            clearInterval(streamingIntervalRef.current);
          }

          // Streaming complete, append any parsed properties to the message
          if (response.properties && response.properties.length > 0) {
            setMessages(prev => prev.map(msg => 
              msg.id === agentMsgId 
                ? { ...msg, properties: response.properties }
                : msg
            ));
          }
        }
      }, 20); // Conversational word-by-word streaming

    } catch (err) {
      console.error(err);
      setIsLoading(false);
      
      const errorMsg: Message = {
        id: Math.random().toString(),
        sender: 'agent',
        text: "I experienced a brief server timeout connecting to the HMS Property database. Please retry.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    }
  };

  const startChat = (initialInput?: string) => {
    // Clear any active streaming
    if (streamingIntervalRef.current) {
      clearInterval(streamingIntervalRef.current);
    }

    const welcomeText = `### Welcome to HMS Property Dealer! 🏠\n\nI am your intelligent AI Property Advisor. \n\nI can:\n* **Find matching properties** (e.g. *"Find apartments in Fatehpura"*)\n* **Verify details and owners** (e.g. *"Who is the owner of UD001?"*)\n* **Check availability status**\n\n*How can I assist you with your real estate search today?*`;
    
    const agentMsgId = 'welcome';
    const placeholderMsg: Message = {
      id: agentMsgId,
      sender: 'agent',
      text: '',
      timestamp: new Date()
    };
    setMessages([placeholderMsg]);

    const words = welcomeText.split(/(\s+)/);
    let currentWordIndex = 0;
    let accumulatedText = '';

    streamingIntervalRef.current = setInterval(() => {
      if (currentWordIndex < words.length) {
        accumulatedText += words[currentWordIndex];
        currentWordIndex++;
        
        setMessages(prev => prev.map(msg => 
          msg.id === agentMsgId 
            ? { ...msg, text: accumulatedText }
            : msg
        ));
      } else {
        if (streamingIntervalRef.current) {
          clearInterval(streamingIntervalRef.current);
        }
        
        // If there was a prefilled prompt from a card click, auto send it after welcome finishes
        if (initialInput) {
          handleSend(initialInput);
        }
      }
    }, 15);
  };

  const formatText = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      let content: React.ReactNode = line;

      // Handle Markdown headers
      if (line.startsWith('###')) {
        return <h3 key={idx} style={{ marginTop: '10px', marginBottom: '4px', color: 'var(--accent-indigo)', fontWeight: 800, fontSize: '0.92rem' }}>{line.replace('###', '').trim()}</h3>;
      }
      if (line.startsWith('##')) {
        return <h3 key={idx} style={{ marginTop: '12px', marginBottom: '4px', color: 'var(--accent-indigo)', fontWeight: 800, fontSize: '0.98rem' }}>{line.replace('##', '').trim()}</h3>;
      }

      // Handle bold tags
      if (line.includes('**')) {
        const parts = line.split('**');
        content = parts.map((part, index) => {
          if (index % 2 === 1) {
            return <strong key={index} style={{ color: 'var(--accent-indigo)', fontWeight: 700 }}>{part}</strong>;
          }
          return part;
        });
      }

      // Handle bullet points
      if (line.trim().startsWith('*') || line.trim().startsWith('-')) {
        return (
          <li key={idx} style={{ marginLeft: '14px', marginBottom: '3px', listStyleType: 'disc', fontSize: '0.82rem' }}>
            {typeof content === 'string' ? line.substring(1).trim() : content}
          </li>
        );
      }

      // Handle numbered lists
      const numMatch = line.match(/^(\d+)\.\s(.*)/);
      if (numMatch) {
        return (
          <li key={idx} style={{ marginLeft: '14px', marginBottom: '3px', listStyleType: 'decimal', fontSize: '0.82rem' }}>
            {numMatch[2]}
          </li>
        );
      }

      return <p key={idx} style={{ marginBottom: '6px', fontSize: '0.82rem', lineHeight: '1.4' }}>{content}</p>;
    });
  };

  const toggleRevealOwner = (propId: string) => {
    if (revealedOwners.includes(propId)) {
      setRevealedOwners(prev => prev.filter(id => id !== propId));
    } else {
      setRevealedOwners(prev => [...prev, propId]);
    }
  };

  return (
    <>
      {/* Floating Toggle Button (matches HMS reference design) */}
      {!isOpen && (
        <div 
          className="chat-toggle-container"
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            zIndex: 9999
          }}
        >
          {/* Glowing suggestion badge */}
          <div 
            onClick={() => setIsOpen(true)}
            className="chat-suggestion-pill"
            style={{
              background: 'var(--bg-secondary)',
              border: '1.5px solid var(--accent-indigo)',
              padding: '10px 16px',
              borderRadius: 'var(--radius-md)',
              boxShadow: '0 8px 24px rgba(79, 70, 229, 0.12)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.8rem',
              fontWeight: 800,
              color: 'var(--accent-indigo)',
              cursor: 'pointer',
              animation: 'scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards, pulseGlow 3s infinite ease-in-out',
              whiteSpace: 'nowrap',
              transition: 'var(--transition-smooth)'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = 'var(--accent-blue)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = 'var(--accent-indigo)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <span>Ask AI Property Advisor</span>
            <span style={{ 
              display: 'inline-block',
              animation: 'bounceLeftRight 1.2s infinite ease-in-out',
              fontSize: '1rem',
              fontWeight: 'bold',
              color: 'var(--accent-blue)'
            }}>
              ➔
            </span>
          </div>

          <button
            onClick={() => setIsOpen(true)}
            className="pulse-active"
            style={{
              background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-indigo))',
              color: '#ffffff',
              border: 'none',
              borderRadius: '50%',
              width: '60px',
              height: '60px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 30px rgba(79, 70, 229, 0.3)',
              transition: 'var(--transition-smooth)'
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.08)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            <MessageSquare size={26} color="#ffffff" />
          </button>
        </div>
      )}

      {/* Primary Chat Box Widget Panel (Sliding Overlay) */}
      {isOpen && (
        <div
          className="glass-panel chat-widget-panel"
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            width: '380px',
            height: '600px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            zIndex: 9999,
            animation: 'scaleIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            boxShadow: '0 12px 40px rgba(148, 163, 184, 0.25)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-secondary)'
          }}
        >
          {/* Header Panel */}
          <div style={{
            background: 'var(--bg-secondary)',
            borderBottom: '1px solid var(--bg-tertiary)',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ textAlign: 'center', flex: 1 }}>
              <h3 style={{
                fontSize: '1.1rem',
                fontWeight: 800,
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-sans)',
                margin: 0
              }}>
                HMS Property Assistant
              </h3>
            </div>

            {/* Collapse Arrow */}
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'var(--bg-primary)',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--accent-indigo)',
                transition: 'var(--transition-smooth)'
              }}
              onMouseOver={(e) => e.currentTarget.style.background = 'var(--bg-tertiary)'}
              onMouseOut={(e) => e.currentTarget.style.background = 'var(--bg-primary)'}
            >
              <ChevronDown size={18} />
            </button>
          </div>

          {/* Body Content based on Active Tab */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            background: 'var(--bg-primary)',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column'
          }}>

            {/* TAB: MESSAGES */}
            {activeTab === 'messages' && (
              <div className="animate-fade-slide-in" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                {messages.length === 0 ? (
                /* Empty state matching patient screen exactly */
                <div style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  gap: '16px',
                  padding: '20px'
                }}>
                  <div style={{
                    width: '72px',
                    height: '72px',
                    borderRadius: '50%',
                    background: 'var(--bg-secondary)',
                    border: '1.5px solid var(--glass-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-muted)'
                  }}>
                    <MessageSquare size={32} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>Messages</h4>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '4px' }}>No messages yet</p>
                  </div>
                  <button 
                    onClick={() => startChat()}
                    className="btn-primary" 
                    style={{ 
                      width: '100%', 
                      maxWidth: '260px', 
                      justifyContent: 'center',
                      background: 'var(--text-primary)',
                      color: '#ffffff',
                      border: 'none',
                      marginTop: '20px',
                      padding: '12px 20px',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: '700'
                    }}
                  >
                    Send us a message
                    <ArrowRight size={16} color="#ffffff" style={{ marginLeft: '6px' }} />
                  </button>
                </div>
              ) : (
                /* Message history */
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      style={{
                        alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                        maxWidth: '90%',
                        animation: 'scaleIn 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards'
                      }}
                    >
                      {/* Message Bubble */}
                      <div style={{
                        background: msg.sender === 'user' 
                          ? '#e0e7ff' /* Soft Royal Blue Glow */
                          : 'var(--bg-secondary)',
                        border: msg.sender === 'user'
                          ? '1px solid rgba(79, 70, 229, 0.15)'
                          : '1px solid var(--glass-border)',
                        color: 'var(--text-primary)',
                        padding: '10px 14px',
                        borderRadius: msg.sender === 'user' 
                          ? '16px 16px 2px 16px' 
                          : '16px 16px 16px 2px',
                        boxShadow: '0 2px 10px rgba(148, 163, 184, 0.05)',
                        lineHeight: 1.4
                      }}>
                        <div className="message-markdown">
                          {formatText(msg.text)}
                        </div>
                      </div>

                      {/* PREMIUM PROPERTY HORIZONTAL SLIDER REPRESENTATION */}
                      {msg.sender === 'agent' && msg.properties && msg.properties.length > 0 && (
                        <div className="horizontal-scroll">
                          {msg.properties.map((prop) => {
                            const isRevealed = revealedOwners.includes(prop["Property ID"]);
                            let badgeBg = 'rgba(16, 185, 129, 0.08)';
                            let badgeColor = 'var(--accent-emerald)';
                            if (prop.Status === 'Sold') {
                              badgeBg = 'rgba(239, 68, 68, 0.08)';
                              badgeColor = 'var(--accent-rose)';
                            } else if (prop.Status === 'Rented') {
                              badgeBg = 'rgba(245, 158, 11, 0.08)';
                              badgeColor = 'var(--accent-amber)';
                            }

                            return (
                              <div 
                                key={prop["Property ID"]}
                                style={{
                                  background: 'var(--bg-secondary)',
                                  border: '1.5px solid var(--glass-border)',
                                  borderRadius: '12px',
                                  padding: '12px',
                                  minWidth: '240px',
                                  maxWidth: '240px',
                                  flexShrink: 0,
                                  boxShadow: '0 4px 15px rgba(148,163,184,0.08)',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '8px'
                                }}
                              >
                                {/* ID & Status */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontSize: '0.62rem', fontWeight: 800, color: 'var(--accent-indigo)', background: 'var(--bg-tertiary)', padding: '2px 8px', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}>
                                    ID: {prop["Property ID"]}
                                  </span>
                                  <span style={{ fontSize: '0.62rem', fontWeight: 800, color: badgeColor, background: badgeBg, padding: '2px 8px', borderRadius: '4px', textTransform: 'uppercase' }}>
                                    {prop.Status}
                                  </span>
                                </div>

                                {/* Type & Location */}
                                <div>
                                  <h4 style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <Building size={12} color="var(--accent-indigo)" />
                                    {prop["Property Type"]}
                                  </h4>
                                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '2px' }}>
                                    📍 {prop.Location}
                                  </span>
                                </div>

                                {/* Area / Bed / Bath */}
                                <div style={{ 
                                  display: 'grid', 
                                  gridTemplateColumns: 'repeat(3, 1fr)', 
                                  gap: '4px',
                                  background: 'var(--bg-primary)',
                                  padding: '6px',
                                  borderRadius: '6px',
                                  fontSize: '0.7rem',
                                  textAlign: 'center',
                                  fontWeight: 700
                                }}>
                                  <div>
                                    <span style={{ display: 'block', fontSize: '0.55rem', color: 'var(--text-muted)' }}>🛏️</span>
                                    <span>{prop.Bedrooms} BHK</span>
                                  </div>
                                  <div>
                                    <span style={{ display: 'block', fontSize: '0.55rem', color: 'var(--text-muted)' }}>🚿</span>
                                    <span>{prop.Bathrooms} B</span>
                                  </div>
                                  <div>
                                    <span style={{ display: 'block', fontSize: '0.55rem', color: 'var(--text-muted)' }}>📐</span>
                                    <span>{prop["Area (Sq Ft)"]}</span>
                                  </div>
                                </div>

                                {/* Price */}
                                <div style={{ borderTop: '1px dashed var(--bg-tertiary)', paddingTop: '6px', marginTop: '2px' }}>
                                  <span style={{ fontSize: '1.05rem', fontWeight: 855, color: 'var(--accent-indigo)' }}>
                                    {formatPrice(prop["Price (₹)"])}
                                  </span>
                                </div>

                                {/* Reveal contact workflow */}
                                <div style={{ marginTop: 'auto' }}>
                                  {isRevealed ? (
                                    <div style={{
                                      background: 'rgba(79, 70, 229, 0.05)',
                                      border: '1.5px solid var(--accent-indigo)',
                                      borderRadius: '6px',
                                      padding: '6px 8px',
                                      fontSize: '0.72rem',
                                      display: 'flex',
                                      flexDirection: 'column',
                                      gap: '4px'
                                    }}>
                                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
                                        <User size={12} color="var(--accent-indigo)" />
                                        {prop["Owner Name"]}
                                      </span>
                                      <a href={`tel:${prop.Phone}`} style={{ color: 'var(--accent-indigo)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 800 }}>
                                        <PhoneCall size={12} />
                                        +91 {prop.Phone}
                                      </a>
                                    </div>
                                  ) : (
                                    <button 
                                      onClick={() => toggleRevealOwner(prop["Property ID"])}
                                      style={{
                                        width: '100%',
                                        background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-indigo))',
                                        border: 'none',
                                        color: '#ffffff',
                                        fontWeight: 700,
                                        fontSize: '0.7rem',
                                        padding: '8px 10px',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '4px'
                                      }}
                                    >
                                      <User size={12} color="#ffffff" />
                                      Reveal Owner Contact
                                    </button>
                                  )}
                                </div>

                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Time badge */}
                      <span style={{
                        display: 'block',
                        fontSize: '0.6rem',
                        color: 'var(--text-muted)',
                        marginTop: '3px',
                        textAlign: msg.sender === 'user' ? 'right' : 'left'
                      }}>
                        {msg.sender === 'user' ? 'You' : 'Advisor'} • {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))}

                  {/* Typing Indicator */}
                  {isLoading && (
                    <div style={{ alignSelf: 'flex-start', maxWidth: '85%' }}>
                      <div style={{
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--glass-border)',
                        padding: '10px 14px',
                        borderRadius: '16px 16px 16px 2px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}>
                        <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'var(--accent-blue)', animation: 'typing 1.4s infinite ease-in-out', animationDelay: '0s' }} />
                        <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'var(--accent-indigo)', animation: 'typing 1.4s infinite ease-in-out', animationDelay: '0.2s' }} />
                        <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'var(--accent-gold)', animation: 'typing 1.4s infinite ease-in-out', animationDelay: '0.4s' }} />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}
              </div>
            )}

            {/* TAB: HOME */}
            {activeTab === 'home' && (
              <div className="animate-fade-slide-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ textAlign: 'center', padding: '10px 0' }}>
                  <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    background: 'var(--accent-gold-glow)',
                    color: 'var(--accent-gold)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '10px'
                  }}>
                    <Sparkles size={28} />
                  </div>
                  <h4 style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-primary)' }}>Welcome to HMS Property Assistant</h4>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Access verified database lists or secure owner contacts instantly.
                  </p>
                </div>

                <div className="glass-panel" style={{ padding: '14px', background: 'var(--bg-secondary)' }}>
                  <h5 style={{ fontSize: '0.72rem', color: 'var(--accent-indigo)', fontWeight: 800, textTransform: 'uppercase', marginBottom: '6px' }}>
                    Quick Operations
                  </h5>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <button 
                      onClick={() => { setActiveTab('messages'); handleSend("Show me apartments in Fatehpura"); }}
                      style={{ background: 'var(--bg-primary)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', textAlign: 'left', fontWeight: 700 }}
                    >
                      <span>🔍 Find Apartments in Fatehpura</span>
                      <ArrowRight size={12} color="var(--accent-indigo)" />
                    </button>
                    <button 
                      onClick={() => { setActiveTab('messages'); handleSend("Show me villas in Fatehpura"); }}
                      style={{ background: 'var(--bg-primary)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', textAlign: 'left', fontWeight: 700 }}
                    >
                      <span>🏡 Find Villas in Fatehpura</span>
                      <ArrowRight size={12} color="var(--accent-indigo)" />
                    </button>
                    <button 
                      onClick={() => { setActiveTab('messages'); handleSend("Who is the owner of property ID UD011?"); }}
                      style={{ background: 'var(--bg-primary)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', textAlign: 'left', fontWeight: 700 }}
                    >
                      <span>🔐 Verify Owner of UD011</span>
                      <ArrowRight size={12} color="var(--accent-indigo)" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: LISTINGS (direct quick browse inside widget) */}
            {activeTab === 'listings' && (
              <div className="animate-fade-slide-in" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ borderBottom: '1px solid var(--bg-tertiary)', paddingBottom: '8px' }}>
                  <h4 style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Building size={14} color="var(--accent-indigo)" />
                    Fatehpura Database Core
                  </h4>
                  <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Quick reference cards from the active RAG list
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {mockProperties.map((prop) => (
                    <div 
                      key={prop["Property ID"]} 
                      className="glass-panel" 
                      onClick={() => { setActiveTab('messages'); handleSend(`Tell me more about property ID ${prop["Property ID"]}`); }}
                      style={{ 
                        padding: '10px', 
                        background: 'var(--bg-secondary)', 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        cursor: 'pointer',
                        fontSize: '0.75rem' 
                      }}
                      onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-indigo)'}
                      onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--glass-border)'}
                    >
                      <div>
                        <span style={{ fontWeight: 700, display: 'block', color: 'var(--text-primary)' }}>
                          {prop["Property Type"]} ({prop["Property ID"]})
                        </span>
                        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                          {prop.Bedrooms} BHK • {prop["Area (Sq Ft)"]} Sqft
                        </span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontWeight: 800, color: 'var(--accent-indigo)', display: 'block' }}>
                          {formatPrice(prop["Price (₹)"])}
                        </span>
                        <span style={{ fontSize: '0.62rem', color: prop.Status === 'Available' ? 'var(--accent-emerald)' : 'var(--text-muted)' }}>
                          {prop.Status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: HELP (FAQs) */}
            {activeTab === 'help' && (
              <div className="animate-fade-slide-in" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <h4 style={{ fontWeight: 800, fontSize: '0.9rem', borderBottom: '1px solid var(--bg-tertiary)', paddingBottom: '8px', color: 'var(--text-primary)' }}>
                  HMS Property Help Desk
                </h4>
                
                {[
                  {
                    q: "What is this real estate AI?",
                    a: "It is an advanced RAG-powered chatbot connected to our live real estate database webhook to verify titles, retrieve matching listings, and deliver details instantly."
                  },
                  {
                    q: "How do I perform property searches?",
                    a: "Simply state your query in plain English, like 'Find apartments in Fatehpura' or 'Show me villas under 75 Lakhs'. The AI parses database entries and renders interactive visual cards."
                  },
                  {
                    q: "How can I contact a property owner?",
                    a: "When the AI renders property cards inside the chat bubble, click the 'Reveal Owner Contact' button. The owner's verified name and direct phone number will be displayed."
                  },
                  {
                    q: "Is my personal data protected?",
                    a: "Yes. All sessions are isolated via secure headers communicating through safe local reverse proxies with the n8n servers."
                  }
                ].map((item, index) => (
                  <div key={index} style={{ borderBottom: '1px solid var(--bg-tertiary)', paddingBottom: '8px' }}>
                    <button
                      onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: expandedFaq === index ? 'var(--accent-indigo)' : 'var(--text-primary)',
                        width: '100%',
                        textAlign: 'left',
                        fontWeight: 700,
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <span>{item.q}</span>
                      <span>{expandedFaq === index ? '−' : '+'}</span>
                    </button>
                    {expandedFaq === index && (
                      <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '6px', paddingLeft: '4px', lineHeight: 1.45 }}>
                        {item.a}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

          </div>

          {/* Chat Input Bar */}
          {activeTab === 'messages' && messages.length > 0 && (
            <div style={{
              background: 'var(--bg-secondary)',
              borderTop: '1px solid var(--bg-tertiary)',
              padding: '12px 16px',
              display: 'flex',
              gap: '10px',
              alignItems: 'center'
            }}>
              <input
                type="text"
                placeholder="Type your property or status request..."
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend(inputVal)}
                style={{
                  flex: 1,
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-primary)',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  fontSize: '0.82rem',
                  outline: 'none',
                  transition: 'var(--transition-smooth)'
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = 'var(--accent-indigo)'}
                onBlur={(e) => e.currentTarget.style.borderColor = 'var(--glass-border)'}
              />
              <button
                onClick={() => handleSend(inputVal)}
                style={{
                  background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-indigo))',
                  border: 'none',
                  borderRadius: '8px',
                  width: '38px',
                  height: '38px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#ffffff',
                  boxShadow: '0 4px 10px rgba(79, 70, 229, 0.15)'
                }}
              >
                <Send size={16} color="#ffffff" />
              </button>
            </div>
          )}

          {/* Footer Navigation Tab Bar (matches HMS reference perfectly) */}
          <div style={{
            background: 'var(--bg-secondary)',
            borderTop: '1px solid var(--bg-tertiary)',
            display: 'flex',
            justifyContent: 'space-around',
            padding: '8px 0',
            fontSize: '0.72rem'
          }}>
            {/* Tab: HOME */}
            <button
              onClick={() => setActiveTab('home')}
              style={{
                background: 'none',
                border: 'none',
                color: activeTab === 'home' ? 'var(--accent-indigo)' : 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1px',
                fontWeight: activeTab === 'home' ? 800 : 500,
                transition: 'var(--transition-smooth)'
              }}
            >
              <Home size={16} style={{ transform: activeTab === 'home' ? 'translateY(-1px)' : 'none', transition: 'var(--transition-smooth)' }} />
              <span>Home</span>
              <span style={{
                width: '4px',
                height: '4px',
                borderRadius: '50%',
                background: activeTab === 'home' ? 'var(--accent-indigo)' : 'transparent',
                marginTop: '1px',
                transition: 'var(--transition-smooth)'
              }} />
            </button>

            {/* Tab: MESSAGES */}
            <button
              onClick={() => setActiveTab('messages')}
              style={{
                background: 'none',
                border: 'none',
                color: activeTab === 'messages' ? 'var(--accent-indigo)' : 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1px',
                fontWeight: activeTab === 'messages' ? 800 : 500,
                transition: 'var(--transition-smooth)'
              }}
            >
              <MessageSquare size={16} style={{ transform: activeTab === 'messages' ? 'translateY(-1px)' : 'none', transition: 'var(--transition-smooth)' }} />
              <span>Messages</span>
              <span style={{
                width: '4px',
                height: '4px',
                borderRadius: '50%',
                background: activeTab === 'messages' ? 'var(--accent-indigo)' : 'transparent',
                marginTop: '1px',
                transition: 'var(--transition-smooth)'
              }} />
            </button>

            {/* Tab: LISTINGS */}
            <button
              onClick={() => setActiveTab('listings')}
              style={{
                background: 'none',
                border: 'none',
                color: activeTab === 'listings' ? 'var(--accent-indigo)' : 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1px',
                fontWeight: activeTab === 'listings' ? 800 : 500,
                transition: 'var(--transition-smooth)'
              }}
            >
              <Compass size={16} style={{ transform: activeTab === 'listings' ? 'translateY(-1px)' : 'none', transition: 'var(--transition-smooth)' }} />
              <span>Listings</span>
              <span style={{
                width: '4px',
                height: '4px',
                borderRadius: '50%',
                background: activeTab === 'listings' ? 'var(--accent-indigo)' : 'transparent',
                marginTop: '1px',
                transition: 'var(--transition-smooth)'
              }} />
            </button>

            {/* Tab: HELP */}
            <button
              onClick={() => setActiveTab('help')}
              style={{
                background: 'none',
                border: 'none',
                color: activeTab === 'help' ? 'var(--accent-indigo)' : 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1px',
                fontWeight: activeTab === 'help' ? 800 : 500,
                transition: 'var(--transition-smooth)'
              }}
            >
              <HelpCircle size={16} style={{ transform: activeTab === 'help' ? 'translateY(-1px)' : 'none', transition: 'var(--transition-smooth)' }} />
              <span>Help</span>
              <span style={{
                width: '4px',
                height: '4px',
                borderRadius: '50%',
                background: activeTab === 'help' ? 'var(--accent-indigo)' : 'transparent',
                marginTop: '1px',
                transition: 'var(--transition-smooth)'
              }} />
            </button>
          </div>

        </div>
      )}
    </>
  );
};
