import React, { useState, useEffect, useRef } from 'react';

const MessengerPopup = ({ 
  show, 
  user, 
  contacts, 
  activeChat, 
  conversations, 
  onClose, 
  onSelectChat, 
  onSendMessage 
}) => {
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Move ALL hooks to the top level - NO conditional hooks
  const filteredContacts = contacts.filter(contact => 
    contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // UseEffect should be unconditional - always call it
  useEffect(() => {
    if (activeChat) {
      scrollToBottom();
      inputRef.current?.focus();
    }
  }, [activeChat, conversations]);

  if (!show) return null;

  const handleSend = () => {
    if (message.trim() && activeChat) {
      onSendMessage(activeChat.id, message);
      setMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Calculate unread messages for each contact
  const getUnreadCount = (contactId) => {
    const chat = conversations[contactId];
    if (!chat) return 0;
    return chat.filter(msg => !msg.isOwn && !msg.read).length;
  };

  // Get last message for a contact
  const getLastMessage = (contactId) => {
    const chat = conversations[contactId];
    if (!chat || chat.length === 0) return 'No messages yet';
    const lastMsg = chat[chat.length - 1];
    return `${lastMsg.isOwn ? 'You: ' : ''}${lastMsg.message}`;
  };

  // Get last message time
  const getLastMessageTime = (contactId) => {
    const chat = conversations[contactId];
    if (!chat || chat.length === 0) return '';
    return chat[chat.length - 1].timestamp;
  };

  return (
    <>
      {/* Overlay */}
      {show && (
        <div 
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-25"
          style={{ zIndex: 1040 }}
          onClick={onClose}
        />
      )}
      
      {/* Messenger Popup */}
      {show && (
        <div className="position-fixed bottom-0 end-0 mb-3 me-3" style={{ width: '350px', zIndex: 1050 }}>
          <div className="card shadow-lg border-0" style={{ height: '500px', borderRadius: '10px', overflow: 'hidden' }}>
            {/* Messenger Header */}
            <div className="card-header bg-white d-flex justify-content-between align-items-center py-3 border-bottom" style={{ borderRadius: '10px 10px 0 0' }}>
              <div className="d-flex align-items-center">
                <h5 className="mb-0 fw-bold">Messenger</h5>
                {activeChat && (
                  <div className="ms-3 d-flex align-items-center">
                    <div className="position-relative me-2">
                      <img 
                        src={activeChat.profile_image} 
                        className="rounded-circle"
                        alt={activeChat.name}
                        style={{ width: '32px', height: '32px', objectFit: 'cover' }}
                      />
                      {activeChat.isOnline && (
                        <div className="position-absolute bottom-0 end-0 bg-success rounded-circle border border-white"
                             style={{ width: '10px', height: '10px' }}></div>
                      )}
                    </div>
                    <div>
                      <h6 className="mb-0">{activeChat.name}</h6>
                      <small className="text-success">Active now</small>
                    </div>
                  </div>
                )}
              </div>
              <div className="d-flex gap-2">
                <button className="btn btn-light btn-sm rounded-circle p-1" style={{ width: '32px', height: '32px' }}>
                  <i className="bi bi-camera-video text-muted"></i>
                </button>
                <button className="btn btn-light btn-sm rounded-circle p-1" style={{ width: '32px', height: '32px' }}>
                  <i className="bi bi-telephone text-muted"></i>
                </button>
                <button className="btn btn-light btn-sm rounded-circle p-1" style={{ width: '32px', height: '32px' }}>
                  <i className="bi bi-info-circle text-muted"></i>
                </button>
                <button 
                  className="btn btn-light btn-sm rounded-circle p-1" 
                  style={{ width: '32px', height: '32px' }}
                  onClick={onClose}
                >
                  <i className="bi bi-x-lg text-muted"></i>
                </button>
              </div>
            </div>
            
            {/* Messenger Body */}
            <div className="card-body p-0 d-flex flex-column" style={{ height: 'calc(500px - 120px)' }}>
              {/* Search Bar (when no active chat) */}
              {!activeChat && (
                <div className="p-3 border-bottom">
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-light border-0">
                      <i className="bi bi-search text-muted"></i>
                    </span>
                    <input 
                      type="text" 
                      className="form-control bg-light border-0" 
                      placeholder="Search Messenger..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              )}
              
              {/* Back Button (when in chat) */}
              {activeChat && (
                <div className="p-3 border-bottom d-flex align-items-center">
                  <button 
                    className="btn btn-link p-0 me-3 text-decoration-none"
                    onClick={() => onSelectChat(null)}
                  >
                    <i className="bi bi-arrow-left fs-5"></i>
                  </button>
                  <div className="d-flex align-items-center flex-grow-1">
                    <h6 className="mb-0">All conversations</h6>
                  </div>
                </div>
              )}
              
              {/* Content Area */}
              <div className="flex-grow-1 overflow-hidden">
                {!activeChat ? (
                  /* Contacts List */
                  <div className="h-100 overflow-auto">
                    {filteredContacts.length === 0 ? (
                      <div className="text-center py-5 text-muted">
                        <i className="bi bi-search display-6 mb-3"></i>
                        <p>No contacts found</p>
                      </div>
                    ) : (
                      filteredContacts.map(contact => {
                        const unreadCount = getUnreadCount(contact.id);
                        return (
                          <div 
                            key={contact.id} 
                            className="d-flex align-items-center p-3 border-bottom"
                            style={{ cursor: 'pointer' }}
                            onClick={() => onSelectChat(contact)}
                          >
                            <div className="position-relative me-3">
                              <img 
                                src={contact.profile_image} 
                                className="rounded-circle"
                                alt={contact.name}
                                style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                              />
                              {contact.isOnline && (
                                <div className="position-absolute bottom-0 end-0 bg-success rounded-circle border border-white"
                                     style={{ width: '12px', height: '12px' }}></div>
                              )}
                            </div>
                            <div className="flex-grow-1">
                              <div className="d-flex justify-content-between align-items-center">
                                <h6 className="mb-0">{contact.name}</h6>
                                <small className="text-muted">{getLastMessageTime(contact.id)}</small>
                              </div>
                              <div className="d-flex justify-content-between align-items-center">
                                <small className="text-muted text-truncate me-2" style={{ maxWidth: '180px' }}>
                                  {getLastMessage(contact.id)}
                                </small>
                                {unreadCount > 0 && (
                                  <span className="badge bg-primary rounded-pill" style={{ fontSize: '0.6rem' }}>
                                    {unreadCount}
                                </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                ) : (
                  /* Chat Messages */
                  <div className="d-flex flex-column h-100">
                    {/* Messages Area */}
                    <div className="flex-grow-1 p-3 overflow-auto bg-light">
                      {(conversations[activeChat.id] || []).map(msg => (
                        <div 
                          key={msg.id} 
                          className={`mb-3 ${msg.isOwn ? 'text-end' : ''}`}
                        >
                          {!msg.isOwn && (
                            <div className="d-flex align-items-center mb-1">
                              <img 
                                src={activeChat.profile_image} 
                                className="rounded-circle me-2"
                                alt={activeChat.name}
                                style={{ width: '28px', height: '28px', objectFit: 'cover' }}
                              />
                              <small className="text-muted">{activeChat.name}</small>
                            </div>
                          )}
                          <div 
                            className={`d-inline-block p-3 rounded-3 ${msg.isOwn ? 'bg-primary text-white' : 'bg-white'}`}
                            style={{ 
                              maxWidth: '80%',
                              boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                            }}
                          >
                            <p className="mb-1">{msg.message}</p>
                            <small className={`d-block text-end ${msg.isOwn ? 'text-white-50' : 'text-muted'}`}>
                              {msg.timestamp}
                            </small>
                          </div>
                        </div>
                      ))}
                      <div ref={messagesEndRef} />
                    </div>
                    
                    {/* Message Input */}
                    <div className="p-3 border-top bg-white">
                      <div className="input-group">
                        <button className="btn btn-light rounded-circle me-2" style={{ width: '40px', height: '40px' }}>
                          <i className="bi bi-emoji-smile"></i>
                        </button>
                        <button className="btn btn-light rounded-circle me-2" style={{ width: '40px', height: '40px' }}>
                          <i className="bi bi-image"></i>
                        </button>
                        <button className="btn btn-light rounded-circle me-2" style={{ width: '40px', height: '40px' }}>
                          <i className="bi bi-paperclip"></i>
                        </button>
                        <input 
                          ref={inputRef}
                          type="text" 
                          className="form-control rounded-pill" 
                          placeholder="Type a message..." 
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          onKeyPress={handleKeyPress}
                          style={{ paddingLeft: '15px', paddingRight: '15px' }}
                        />
                        <button 
                          className="btn btn-primary rounded-circle ms-2" 
                          style={{ width: '40px', height: '40px' }}
                          onClick={handleSend}
                          disabled={!message.trim()}
                        >
                          <i className="bi bi-send"></i>
                        </button>
                      </div>
                      <div className="mt-2 text-center">
                        <small className="text-muted">
                          <i className="bi bi-lock me-1"></i>
                          Your messages are end-to-end encrypted
                        </small>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* New Message Button */}
            {!activeChat && (
              <div className="card-footer bg-white border-top py-2">
                <button className="btn btn-primary w-100 rounded-pill">
                  <i className="bi bi-pencil-square me-2"></i>
                  New Message
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default MessengerPopup;