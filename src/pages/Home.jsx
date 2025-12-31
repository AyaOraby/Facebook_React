import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { usePosts } from '../hooks/usePosts';
import { useReactions } from '../hooks/useReactions';
import Navbar from '../components/common/Navbar';
import Alert from '../components/common/Alert';
import LoadingSpinner from '../components/common/LoadingSpinner';
import PostList from '../components/posts/PostList';
import Pagination from '../components/layout/Pagination';
import CreatePostModal from '../components/posts/CreatePostModal';
import SharePostModal from '../components/posts/SharePostModal';
import CreatePostCard from '../components/posts/CreatePostCard';
import MessengerPopup from '../components/messenger/MessengerPopup';

const Home = () => {
  const navigate = useNavigate();
  
  const { user, loading: authLoading, logout } = useAuth();
  const { 
    posts, 
    loading: postsLoading, 
    error, 
    pagination, 
    loadingMore,
    fetchPosts, 
    createPost, 
    deletePost, 
    sharePost,
    setPosts 
  } = usePosts();
  
  const {
    reactions,
    showReactions,
    hoveredReaction,
    setHoveredReaction,
    handleReaction,
    toggleReactionPicker,
    getCurrentReaction,
    getReactionDisplay,
    getReactionIcon,
    getReactionColor,
    reactionTypes
  } = useReactions();
  const [confirmDeletePostId, setConfirmDeletePostId] = useState(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [sharePostData, setSharePostData] = useState(null);
  const [alert, setAlert] = useState(null);
  const [showMessenger, setShowMessenger] = useState(false);
  const [activeChat, setActiveChat] = useState(null);
  
  // Mock contacts data - replace with real data from your API
  const [contacts, setContacts] = useState([
    { id: 1, name: 'John Doe', username: 'johndoe', profile_image: 'https://i.pravatar.cc/150?img=1', isOnline: true, lastSeen: '2 min ago' },
    { id: 2, name: 'Jane Smith', username: 'janesmith', profile_image: 'https://i.pravatar.cc/150?img=2', isOnline: true, lastSeen: 'Just now' },
    { id: 3, name: 'Bob Johnson', username: 'bobjohnson', profile_image: 'https://i.pravatar.cc/150?img=3', isOnline: false, lastSeen: '1 hour ago' },
    { id: 4, name: 'Alice Brown', username: 'alicebrown', profile_image: 'https://i.pravatar.cc/150?img=4', isOnline: true, lastSeen: '5 min ago' },
  ]);
  
  // Mock conversations data
  const [conversations, setConversations] = useState({
    1: [
      { id: 1, sender: 'johndoe', message: 'Hey there! How are you?', timestamp: '10:30 AM', isOwn: false },
      { id: 2, sender: 'you', message: 'I\'m good! Working on the project.', timestamp: '10:32 AM', isOwn: true },
    ],
    2: [
      { id: 1, sender: 'janesmith', message: 'Did you see the new update?', timestamp: 'Yesterday', isOwn: false },
    ],
  });

  useEffect(() => {
    if (user) {
      fetchPosts();
    }
  }, [user, fetchPosts]);

  const showAlert = (message, type) => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 3000);
  };

  const handleCreatePost = async (postData) => {
    try {
      const newPost = await createPost(postData);
      
      if (postData.privacy === 'public') {
        const completePost = {
          ...newPost,
          id: newPost.id,
          body: postData.body,
          image: newPost.image || null,
          author: {
            id: user.id,
            name: user.name,
            username: user.username,
            profile_image: user.profile_image
          },
          tags: [],
          likes_count: 0,
          comments_count: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          privacy: postData.privacy
        };
        
        setPosts(prev => [completePost, ...prev]);
      }
      
      showAlert(`Post created successfully! (${postData.privacy === 'public' ? 'Public' : 'Private'})`, 'success');
      return true;
    } catch (error) {
      showAlert('Failed to create post. Please try again.', 'danger');
      return false;
    }
  };

const handleDeletePost = (postId) => {
  setConfirmDeletePostId(postId);
};


  const handleShare = (post) => {
    setSharePostData(post);
    setShowShareModal(true);
  };

  const handleSharePost = async (shareData) => {
    try {
      const newPost = await sharePost(shareData);
      
      const completePost = {
        ...newPost,
        id: newPost.id,
        body: shareData.body,
        image: newPost.image || null,
        author: {
          id: user.id,
          name: user.name,
          username: user.username,
          profile_image: user.profile_image
        },
        tags: [],
        likes_count: 0,
        comments_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        privacy: 'public'
      };
      
      setPosts(prev => [completePost, ...prev]);
      showAlert('Post shared successfully!', 'success');
      return true;
    } catch (error) {
      showAlert('Failed to share post. Please try again.', 'danger');
      return false;
    }
  };

  const handleSendMessage = (contactId, messageText) => {
    const newMessage = {
      id: conversations[contactId]?.length + 1 || 1,
      sender: 'you',
      message: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isOwn: true
    };
    
    setConversations(prev => ({
      ...prev,
      [contactId]: [...(prev[contactId] || []), newMessage]
    }));
    
    showAlert('Message sent!', 'success');
  };

  const handleStartChat = (contact) => {
    setActiveChat(contact);
    setShowMessenger(true);
  };


  
  const loadMorePosts = () => {
    if (pagination.hasNextPage && !loadingMore) {
      fetchPosts(pagination.currentPage + 1);
    }
  };

  if (authLoading) {
    return <LoadingSpinner fullPage message="Loading..." />;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-vh-100 bg-light" style={{ backgroundColor: '#f0f2f5' }}>
      <Alert 
        message={alert?.message} 
        type={alert?.type} 
        onClose={() => setAlert(null)} 
      />
      
      <Navbar user={user} onLogout={logout} onMessengerClick={() => setShowMessenger(!showMessenger)} />
      
      <div className="container-fluid mt-5 pt-4">
        <div className="row justify-content-center">
          {/* Left Sidebar - Facebook style */}
          <div className="col-lg-3 d-none d-lg-block pe-lg-0">
            <div className="sticky-top" style={{ top: '80px', width: '360px', maxWidth: '100%' }}>
              <div className="card border-0 shadow-none mb-3 bg-transparent">
                <div className="card-body p-0">
                  <button
  className="d-flex align-items-center mb-3 p-3 rounded hover-bg border-0 bg-transparent w-100 text-start"
  style={{ cursor: 'pointer' }}
  onClick={() => navigate(`/profile/${user.id}`)}
>
  <img 
    src={user.profile_image || 'https://i.pravatar.cc/40'} 
    className="rounded-circle me-3"
    alt={user.name}
    style={{ width: '36px', height: '36px', objectFit: 'cover' }}
  />
  <h6 className="mb-0 fw-bold">{user.name}</h6>
</button>
                  <div className="mb-2">
                    <button className="btn btn-light w-100 text-start d-flex align-items-center p-3 rounded hover-bg border-0">
                      <i className="bi bi-people-fill text-primary me-3 fs-5"></i>
                      <span className="fw-semibold">Friends</span>
                    </button>
                  </div>
                  
                  <div className="mb-2">
                    <button className="btn btn-light w-100 text-start d-flex align-items-center p-3 rounded hover-bg border-0">
                      <i className="bi bi-collection-play text-danger me-3 fs-5"></i>
                      <span className="fw-semibold">Watch</span>
                    </button>
                  </div>
                  
                  <div className="mb-2">
                    <button className="btn btn-light w-100 text-start d-flex align-items-center p-3 rounded hover-bg border-0">
                      <i className="bi bi-shop text-warning me-3 fs-5"></i>
                      <span className="fw-semibold">Marketplace</span>
                    </button>
                  </div>
                  
                  <div className="mb-2">
                    <button className="btn btn-light w-100 text-start d-flex align-items-center p-3 rounded hover-bg border-0">
                      <i className="bi bi-clock-history text-secondary me-3 fs-5"></i>
                      <span className="fw-semibold">Memories</span>
                    </button>
                  </div>
                  
                  <div className="mb-2">
                    <button className="btn btn-light w-100 text-start d-flex align-items-center p-3 rounded hover-bg border-0">
                      <i className="bi bi-bookmark text-success me-3 fs-5"></i>
                      <span className="fw-semibold">Saved</span>
                    </button>
                  </div>
                  
                  <div className="mb-2">
                    <button className="btn btn-light w-100 text-start d-flex align-items-center p-3 rounded hover-bg border-0">
                      <i className="bi bi-flag text-info me-3 fs-5"></i>
                      <span className="fw-semibold">Pages</span>
                    </button>
                  </div>
                  
                  <div className="mb-2">
                    <button className="btn btn-light w-100 text-start d-flex align-items-center p-3 rounded hover-bg border-0">
                      <i className="bi bi-calendar-event text-danger me-3 fs-5"></i>
                      <span className="fw-semibold">Events</span>
                    </button>
                  </div>
                  
                  <div className="mb-2">
                    <button className="btn btn-light w-100 text-start d-flex align-items-center p-3 rounded hover-bg border-0">
                      <i className="bi bi-graph-up text-success me-3 fs-5"></i>
                      <span className="fw-semibold">Ads Manager</span>
                    </button>
                  </div>
                  
                  <hr className="my-3" />
                  
                  {/* <div className="mb-3">
                    <h6 className="text-muted mb-3 px-3">Your Shortcuts</h6>
                    <button className="btn btn-light w-100 text-start d-flex align-items-center p-3 rounded hover-bg border-0">
                      <div className="bg-light rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '36px', height: '36px' }}>
                        <i className="bi bi-plus-lg text-muted"></i>
                      </div>
                      <span className="fw-semibold">Add Shortcut</span>
                    </button>
                  </div> */}
                </div>
              </div>
            </div>
          </div>
          
          {/* Main Content */}
          <div className="col-lg-6 px-lg-3" style={{ maxWidth: '680px' }}>
            <CreatePostCard 
              user={user} 
              onCreatePost={() => setShowCreateModal(true)} 
            />
            
            {error && (
              <div className="alert alert-danger">
                {error}
                <button 
                  className="btn btn-sm btn-outline-danger ms-3"
                  onClick={() => fetchPosts(1)}
                >
                  Try Again
                </button>
              </div>
            )}
            
            {postsLoading ? (
              <LoadingSpinner message="Loading posts..." />
            ) : (
              <>
                <PostList
                  posts={posts}
                  currentUser={user}
                  onDelete={handleDeletePost}
                  onShare={handleShare}
                  reactions={reactions}
                  showReactions={showReactions}
                  hoveredReaction={hoveredReaction}
                  onReaction={handleReaction}
                  onToggleReactionPicker={toggleReactionPicker}
                  onHoverReaction={setHoveredReaction}
                  getReactionDisplay={getReactionDisplay}
                  getReactionIcon={getReactionIcon}
                  getReactionColor={getReactionColor}
                  getCurrentReaction={getCurrentReaction}
                  reactionTypes={reactionTypes}
                />
                
                <Pagination
                  pagination={pagination}
                  loadingMore={loadingMore}
                  onPrevious={() => fetchPosts(pagination.currentPage - 1)}
                  onNext={() => fetchPosts(pagination.currentPage + 1)}
                  onLoadMore={loadMorePosts}
                />
              </>
            )}
          </div>
          
          {/* Right Sidebar - Facebook style */}
          <div className="col-lg-3 d-none d-lg-block ps-lg-0">
            <div className="sticky-top" style={{ top: '80px', width: '360px', maxWidth: '100%' }}>
              {/* Birthdays */}
              {/* <div className="card border-0 shadow-sm mb-3">
                <div className="card-body p-3">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="mb-0 fw-bold">Birthdays</h6>
                    <i className="bi bi-three-dots text-muted"></i>
                  </div>
                  
                  <div className="d-flex align-items-center mb-2">
                    <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-3"
                         style={{ width: '40px', height: '40px' }}>
                      <i className="bi bi-gift text-white"></i>
                    </div>
                    <div>
                      <small><strong>John Doe's</strong> birthday is today</small>
                    </div>
                  </div>
                  
                  <hr className="my-2" />
                  
                  <button className="btn btn-outline-primary w-100 btn-sm">
                    <i className="bi bi-calendar-plus me-2"></i>
                    Add birthday
                  </button>
                </div>
              </div>
               */}
              {/* Contacts */}
              <div className="card border-0 shadow-sm mb-3">
                <div className="card-body p-3">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="mb-0 fw-bold">Contacts</h6>
                    <div>
                      <i className="bi bi-camera-video text-muted me-3" style={{ cursor: 'pointer' }}></i>
                      <i className="bi bi-search text-muted me-3" style={{ cursor: 'pointer' }}></i>
                      <i className="bi bi-three-dots text-muted" style={{ cursor: 'pointer' }}></i>
                    </div>
                  </div>
                  
                  <div className="contacts-list">
                    {contacts.map(contact => (
                      <div 
                        key={contact.id} 
                        className="d-flex align-items-center mb-2 p-2 rounded hover-bg"
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleStartChat(contact)}
                      >
                        <div className="position-relative me-3">
                          <img 
                            src={contact.profile_image} 
                            className="rounded-circle"
                            alt={contact.name}
                            style={{ width: '36px', height: '36px', objectFit: 'cover' }}
                          />
                          {contact.isOnline && (
                            <div className="position-absolute bottom-0 end-0 bg-success rounded-circle border border-white"
                                 style={{ width: '10px', height: '10px' }}></div>
                          )}
                        </div>
                        <div className="flex-grow-1">
                          <h6 className="mb-0">{contact.name}</h6>
                          <small className={`text-muted ${contact.isOnline ? 'text-success' : ''}`}>
                            {contact.isOnline ? 'Active now' : `Active ${contact.lastSeen}`}
                          </small>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Group Conversations */}
              {/* <div className="card border-0 shadow-sm mb-3">
                <div className="card-body p-3">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="mb-0 fw-bold">Group Conversations</h6>
                    <i className="bi bi-plus-circle text-primary" style={{ cursor: 'pointer' }}></i>
                  </div>
                  
                  <div className="d-flex align-items-center mb-2 p-2 rounded hover-bg">
                    <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-3"
                         style={{ width: '40px', height: '40px' }}>
                      <i className="bi bi-people text-white"></i>
                    </div>
                    <div>
                      <h6 className="mb-0">Family Group</h6>
                      <small className="text-muted">Mom, Dad, Sarah: "See you..."</small>
                    </div>
                  </div>
                  
                  <div className="d-flex align-items-center mb-2 p-2 rounded hover-bg">
                    <div className="bg-success rounded-circle d-flex align-items-center justify-content-center me-3"
                         style={{ width: '40px', height: '40px' }}>
                      <i className="bi bi-people text-white"></i>
                    </div>
                    <div>
                      <h6 className="mb-0">Work Team</h6>
                      <small className="text-muted">Meeting at 3 PM today</small>
                    </div>
                  </div>
                </div>
              </div>
               */}
              {/* Sponsored */}
              <div className="card border-0 shadow-sm">
                <div className="card-body p-3">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="mb-0 fw-bold">Sponsored</h6>
                    <i className="bi bi-three-dots text-muted"></i>
                  </div>
                  
                  <div className="mb-3">
                    <div className="card border-0 bg-light overflow-hidden">
                      <img 
                        src="https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
                        className="card-img-top"
                        alt="Ad"
                        style={{ height: '200px', objectFit: 'cover' }}
                      />
                      <div className="card-body p-3">
                        <small className="text-muted d-block mb-1">Website • Promoted</small>
                        <h6 className="mb-2 fw-bold">Learn Web Development</h6>
                        <p className="small text-muted mb-2">Master React, Node.js and more with our comprehensive courses</p>
                        <small className="text-muted">codeacademy.com</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <CreatePostModal
        show={showCreateModal}
        user={user}
        onCreatePost={handleCreatePost}
        onClose={() => setShowCreateModal(false)}
      />
      
      <SharePostModal
        show={showShareModal}
        user={user}
        sharePost={sharePostData}
        onShare={handleSharePost}
        onClose={() => {
          setShowShareModal(false);
          setSharePostData(null);
        }}
      />
      

      
        

   
      {/* Messenger Popup */}
      <MessengerPopup
        show={showMessenger}
        user={user}
        contacts={contacts}
        activeChat={activeChat}
        conversations={conversations}
        onClose={() => {
          setShowMessenger(false);
          setActiveChat(null);
        }}
        onSelectChat={setActiveChat}
        onSendMessage={handleSendMessage}
      />
      
      {/* Floating Messenger Button for Mobile */}
      <button 
        className="btn btn-primary rounded-circle d-lg-none position-fixed shadow-lg"
        style={{
          bottom: '20px',
          right: '20px',
          width: '60px',
          height: '60px',
          backgroundColor: '#0084ff',
          border: 'none',
          zIndex: 1000
        }}
        onClick={() => setShowMessenger(true)}
      >
        <i className="bi bi-chat-dots fs-5 text-white"></i>
      </button>

      {confirmDeletePostId && (
  <div
    className="modal fade show d-block"
    tabIndex="-1"
    style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1100 }}
  >
    <div className="modal-dialog modal-dialog-centered">
      <div className="modal-content border-0 rounded-4 shadow-lg">

        {/* Header */}
        <div className="modal-header border-0 pb-0">
          <h5 className="modal-title fw-bold text-danger">
            <i className="bi bi-trash me-2"></i>
            Delete Post
          </h5>
          <button
            className="btn-close"
            onClick={() => setConfirmDeletePostId(null)}
          ></button>
        </div>

        {/* Body */}
        <div className="modal-body text-center py-4">
          <div
            className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle bg-danger bg-opacity-10"
            style={{ width: '70px', height: '70px' }}
          >
            <i className="bi bi-exclamation-triangle-fill text-danger fs-2"></i>
          </div>

          <h6 className="fw-bold mb-2">
            Are you sure you want to delete this post?
          </h6>
          <p className="text-muted mb-0">
            This action cannot be undone.
          </p>
        </div>

        {/* Footer */}
        <div className="modal-footer border-0 justify-content-center pb-4">
          <button
            className="btn btn-light rounded-pill px-4"
            onClick={() => setConfirmDeletePostId(null)}
          >
            Cancel
          </button>

          <button
            className="btn btn-danger rounded-pill px-4"
            onClick={async () => {
              try {
                await deletePost(confirmDeletePostId);
                showAlert('Post deleted successfully', 'success');
              } catch (error) {
                showAlert('Failed to delete post', 'danger');
              } finally {
                setConfirmDeletePostId(null);
              }
            }}
          >
            Delete
          </button>
        </div>

      </div>
    </div>
  </div>
)}

      
      <style>
        {`
          :root {
            --facebook-blue: #1877f2;
            --facebook-gray: #f0f2f5;
            --hover-bg: #f2f2f2;
          }
          
          body {
            background-color: #f0f2f5;
          }
          
          .hover-bg:hover {
            background-color: var(--hover-bg) !important;
          }
          
          .reaction-hover:hover {
            transform: scale(1.3) translateY(-5px);
            transition: transform 0.2s;
          }
          
          .btn-light {
            background-color: white;
            border-color: #dddfe2;
          }
          
          .btn-light:hover {
            background-color: #f2f2f2;
            border-color: #dddfe2;
          }
          
          .card {
            border-radius: 8px !important;
            border: 1px solid #dddfe2 !important;
          }
          
          .contacts-list div:hover {
            background-color: var(--hover-bg);
          }
          
          /* Custom scrollbar */
          ::-webkit-scrollbar {
            width: 8px;
          }
          
          ::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 4px;
          }
          
          ::-webkit-scrollbar-thumb {
            background: #bcc0c4;
            border-radius: 4px;
          }
          
          ::-webkit-scrollbar-thumb:hover {
            background: #a8a8a8;
          }
          
          /* Facebook-like post cards */
          .post-card {
            border-radius: 8px;
            overflow: hidden;
            margin-bottom: 16px;
          }
          
          /* Sticky sidebar adjustments */
          .sticky-top {
            height: calc(100vh - 80px);
            overflow-y: auto;
            padding-right: 8px;
          }
          
          .sticky-top::-webkit-scrollbar {
            width: 6px;
          }
          
          /* Better spacing for large screens */
          @media (min-width: 992px) {
            .container-fluid {
              max-width: 1400px;
            }
            
            .col-lg-6 {
              padding-left: 12px;
              padding-right: 12px;
            }
          }
        `}
      </style>
    </div>
  );
};

export default Home;