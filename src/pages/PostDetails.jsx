import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

// Reuse components from Home
import Navbar from '../components/common/Navbar';
import Alert from '../components/common/Alert';
import LoadingSpinner from '../components/common/LoadingSpinner';

const PostDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // Reuse states from Home
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [commentLoading, setCommentLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [alert, setAlert] = useState(null);
  const [deletingComment, setDeletingComment] = useState(null);
  
  // Reuse reaction states from Home
  const [reactions, setReactions] = useState({});
  const [showReactions, setShowReactions] = useState({});
  const [hoveredReaction, setHoveredReaction] = useState(null);
  
  // Reuse reaction types from Home
  const reactionTypes = {
    like: { emoji: '👍', label: 'Like', color: '#1877F2', icon: 'bi-hand-thumbs-up' },
    love: { emoji: '❤️', label: 'Love', color: '#F33E58', icon: 'bi-heart' },
    care: { emoji: '🥰', label: 'Care', color: '#F7B125', icon: 'bi-emoji-heart-eyes' },
    haha: { emoji: '😂', label: 'Haha', color: '#F7B125', icon: 'bi-emoji-laughing' },
    wow: { emoji: '😯', label: 'Wow', color: '#F7B125', icon: 'bi-emoji-surprise' },
    sad: { emoji: '😢', label: 'Sad', color: '#F7B125', icon: 'bi-emoji-tear' },
    angry: { emoji: '😠', label: 'Angry', color: '#E74C3C', icon: 'bi-emoji-angry' }
  };

  // REUSE: Get current user function from Home
  const getCurrentUser = () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  };

  // REUSE: Show alert function from Home
  const showAlert = (message, type) => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 3000);
  };

  // REUSE: Format date function from Home
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);
    
    if (diffSec < 60) {
      return 'Just now';
    } else if (diffMin < 60) {
      return `${diffMin}m ago`;
    } else if (diffHour < 24) {
      return `${diffHour}h ago`;
    } else if (diffDay < 7) {
      return `${diffDay}d ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
    }
  };

  // REUSE: Logout function from Home
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.clear();
    navigate('/', { replace: true });
    window.location.reload();
  };

  // Initialize user (similar to Home useEffect)
  useEffect(() => {
    const currentUser = getCurrentUser();
    const token = localStorage.getItem('token');
    
    if (!currentUser || !token) {
      navigate('/');
    } else {
      setUser(currentUser);
    }
  }, [navigate]);

  // Fetch post details and comments
  useEffect(() => {
    if (user) {
      fetchPostDetails();
    }
  }, [id, user]);

  const fetchPostDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // Fetch post details
      const postResponse = await fetch(`https://tarmeezacademy.com/api/v1/posts/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!postResponse.ok) {
        throw new Error('Failed to fetch post');
      }
      
      const postData = await postResponse.json();
      setPost(postData.data);
      
      // Fetch comments
      const commentsResponse = await fetch(`https://tarmeezacademy.com/api/v1/posts/${id}/comments`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (commentsResponse.ok) {
        const commentsData = await commentsResponse.json();
        setComments(commentsData.data || []);
      }
      
      setError('');
    } catch (err) {
      setError('Failed to load post details. Please try again.');
      console.error('Error fetching post details:', err);
    } finally {
      setLoading(false);
    }
  };

  // REUSE: Reaction handler from Home
  const handleReaction = (postId, reactionType) => {
    setReactions(prev => ({
      ...prev,
      [postId]: reactionType
    }));
    
    setShowReactions(prev => ({
      ...prev,
      [postId]: false
    }));
    
    showAlert(`Reacted with ${reactionTypes[reactionType].label}`, 'success');
  };

  // REUSE: Toggle reaction picker from Home
  const toggleReactionPicker = (postId) => {
    setShowReactions(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  // REUSE: Get current reaction for a post from Home
  const getCurrentReaction = (postId) => {
    return reactions[postId] || null;
  };

  // REUSE: Get reaction display text from Home
  const getReactionDisplay = (postId) => {
    const reaction = getCurrentReaction(postId);
    if (!reaction) return 'Like';
    return reactionTypes[reaction].label;
  };

  // REUSE: Get reaction icon from Home
  const getReactionIcon = (postId) => {
    const reaction = getCurrentReaction(postId);
    if (!reaction) return 'bi-hand-thumbs-up';
    return reactionTypes[reaction].icon;
  };

  // REUSE: Get reaction color from Home
  const getReactionColor = (postId) => {
    const reaction = getCurrentReaction(postId);
    if (!reaction) return '#65676b';
    return reactionTypes[reaction].color;
  };

  // Add comment
  const handleAddComment = async (e) => {
    e.preventDefault();
    
    if (!newComment.trim()) {
      showAlert('Please write something to comment.', 'warning');
      return;
    }
    
    setCommentLoading(true);
    
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch(`https://tarmeezacademy.com/api/v1/posts/${id}/comments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          body: newComment
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to add comment');
      }
      
      const data = await response.json();
      const newCommentObj = data.data;
      
      setComments(prev => [newCommentObj, ...prev]);
      setNewComment('');
      
      if (post) {
        setPost({
          ...post,
          comments_count: (post.comments_count || 0) + 1
        });
      }
      
      showAlert('Comment added successfully!', 'success');
      
    } catch (err) {
      showAlert('Failed to add comment. Please try again.', 'danger');
    } finally {
      setCommentLoading(false);
    }
  };

  // Delete comment
  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;
    
    try {
      setDeletingComment(commentId);
      const token = localStorage.getItem('token');
      
      const response = await fetch(`https://tarmeezacademy.com/api/v1/comments/${commentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete comment');
      }
      
      setComments(prev => prev.filter(comment => comment.id !== commentId));
      
      if (post) {
        setPost({
          ...post,
          comments_count: Math.max(0, (post.comments_count || 0) - 1)
        });
      }
      
      showAlert('Comment deleted successfully!', 'success');
      
    } catch (err) {
      showAlert('Failed to delete comment. Please try again.', 'danger');
    } finally {
      setDeletingComment(null);
    }
  };

  // Delete post (reuse from Home's delete logic)
  const handleDeletePost = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch(`https://tarmeezacademy.com/api/v1/posts/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete post');
      }
      
      showAlert('Post deleted successfully!', 'success');
      
      setTimeout(() => {
        navigate('/home');
      }, 1500);
      
    } catch (err) {
      showAlert('Failed to delete post. Please try again.', 'danger');
    }
  };

  // Like post
  const handleLikePost = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch(`https://tarmeezacademy.com/api/v1/posts/${id}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to like post');
      }
      
      const data = await response.json();
      
      if (post) {
        setPost({
          ...post,
          likes_count: data.data.likes_count
        });
      }
      
      showAlert(data.message || 'Post liked!', 'success');
      
    } catch (err) {
      showAlert('Failed to like post. Please try again.', 'danger');
    }
  };

  if (loading && !user) {
    return <LoadingSpinner fullPage message="Loading..." />;
  }

  return (
    <div className="min-vh-100 bg-light">
      <Alert 
        message={alert?.message} 
        type={alert?.type} 
        onClose={() => setAlert(null)} 
      />
      
      <Navbar user={user} onLogout={logout} />
      
      <div className="container mt-5 pt-4">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            {/* Back Button */}
            <div className="mb-4">
              <button 
                className="btn btn-outline-secondary"
                onClick={() => navigate('/home')}
              >
                <i className="bi bi-arrow-left me-2"></i>
                Back to Home
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="alert alert-danger">
                {error}
                <button 
                  className="btn btn-sm btn-outline-danger ms-3"
                  onClick={fetchPostDetails}
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Post Display - Reusing similar structure from Home */}
            {loading ? (
              <LoadingSpinner message="Loading post..." />
            ) : post ? (
              <div className="card shadow mb-4">
                {/* Post Header - Reuse structure from Home */}
                <div className="card-header bg-white d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center">
                    <img 
                      src={post.author.profile_image || 'https://i.pravatar.cc/40'} 
                      className="rounded-circle me-2"
                      alt={post.author.username}
                      style={{ width: '45px', height: '45px', objectFit: 'cover', cursor: 'pointer' }}
                      onClick={() => navigate(`/profile/${post.author.id}`)}
                    />
                    <div>
                      <h6 className="mb-0 fw-bold" style={{ cursor: 'pointer' }}
                          onClick={() => navigate(`/profile/${post.author.id}`)}>
                        {post.author.name}
                      </h6>
                      <small className="text-muted">
                        {formatDate(post.created_at)} · <i className="bi bi-globe"></i>
                      </small>
                    </div>
                  </div>
                  
                  {user && post.author.id === user.id && (
                    <button 
                      className="btn btn-sm btn-outline-danger"
                      onClick={handleDeletePost}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  )}
                </div>
                
                {/* Post Content */}
                <div className="card-body">
                  <p className="card-text">{post.body}</p>
                  
                  {post.image && (
                    <div className="mt-3">
                      <img 
                        src={post.image} 
                        className="img-fluid rounded w-100"
                        alt="Post"
                        style={{ maxHeight: '500px', objectFit: 'cover' }}
                      />
                    </div>
                  )}
                  
                  {/* Tags */}
                  {post.tags && post.tags.length > 0 && (
                    <div className="mt-3">
                      {post.tags.map(tag => (
                        <span 
                          key={tag.id}
                          className="badge bg-light text-dark me-1"
                          style={{ fontSize: '0.8rem' }}
                        >
                          #{tag.name}
                        </span>
                      ))}
                    </div>
                  )}
                  
                  {/* Stats */}
                  <div className="d-flex justify-content-between align-items-center mt-3 text-muted">
                    <div>
                      <span className="me-3">
                        <i className="bi bi-hand-thumbs-up text-primary"></i> {post.likes_count || 0}
                      </span>
                      <span>{post.comments_count || 0} comments</span>
                    </div>
                  </div>
                </div>
                
                {/* Action Buttons - Reuse from Home */}
                <div className="card-footer bg-white border-top p-0 position-relative">
                  {/* Reaction Picker */}
                  {showReactions[post.id] && (
                    <div className="position-absolute bottom-100 start-0 mb-2 bg-white rounded-pill shadow-lg p-2"
                         style={{ zIndex: 1000, minWidth: '250px' }}
                         onMouseLeave={() => setShowReactions(prev => ({ ...prev, [post.id]: false }))}>
                      <div className="d-flex gap-1">
                        {Object.entries(reactionTypes).map(([key, reaction]) => (
                          <button
                            key={key}
                            className="btn btn-light rounded-circle p-1"
                            style={{ 
                              width: '40px', 
                              height: '40px',
                              fontSize: '1.5rem',
                              transition: 'transform 0.2s'
                            }}
                            onMouseEnter={() => setHoveredReaction(key)}
                            onMouseLeave={() => setHoveredReaction(null)}
                            onClick={() => handleReaction(post.id, key)}
                            title={reaction.label}
                          >
                            {reaction.emoji}
                          </button>
                        ))}
                      </div>
                      {hoveredReaction && (
                        <div className="position-absolute top-100 start-50 translate-middle-x mt-1 bg-dark text-white rounded px-2 py-1 small"
                             style={{ zIndex: 1001 }}>
                          {reactionTypes[hoveredReaction].label}
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div className="row text-center m-0">
                    <div className="col-4 p-0 position-relative">
                      <button 
                        className={`btn w-100 border-0 rounded-0`}
                        style={{ color: getReactionColor(post.id) }}
                        onMouseEnter={() => toggleReactionPicker(post.id)}
                        onClick={() => {
                          if (!getCurrentReaction(post.id)) {
                            handleReaction(post.id, 'like');
                          } else {
                            setReactions(prev => {
                              const newReactions = { ...prev };
                              delete newReactions[post.id];
                              return newReactions;
                            });
                            showAlert('Reaction removed', 'info');
                          }
                        }}
                      >
                        <i className={`bi ${getReactionIcon(post.id)} me-2`}></i>
                        {getReactionDisplay(post.id)}
                      </button>
                    </div>
                    <div className="col-4 p-0">
                      <button 
                        className="btn btn-light w-100 border-0 rounded-0 text-muted"
                        onClick={() => document.getElementById('commentInput')?.focus()}
                      >
                        <i className="bi bi-chat me-2"></i>
                        Comment
                      </button>
                    </div>
                    <div className="col-4 p-0">
                      <button className="btn btn-light w-100 border-0 rounded-0 text-muted">
                        <i className="bi bi-share me-2"></i>
                        Share
                      </button>
                    </div>
                  </div>
                </div>
                
                {/* Current Reaction Display */}
                {getCurrentReaction(post.id) && (
                  <div className="position-absolute top-0 end-0 mt-2 me-2" style={{ zIndex: 10 }}>
                    <span 
                      className="rounded-circle p-1 d-flex align-items-center justify-content-center"
                      style={{ 
                        backgroundColor: 'white',
                        width: '30px',
                        height: '30px',
                        fontSize: '1rem',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                      }}
                      title={`Reacted with ${reactionTypes[getCurrentReaction(post.id)].label}`}
                    >
                      {reactionTypes[getCurrentReaction(post.id)].emoji}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="card shadow">
                <div className="card-body text-center py-5">
                  <i className="bi bi-exclamation-triangle display-1 text-warning mb-3"></i>
                  <h4 className="text-muted">Post not found</h4>
                  <button 
                    className="btn btn-primary mt-3"
                    onClick={() => navigate('/home')}
                  >
                    <i className="bi bi-arrow-left me-2"></i>
                    Back to Home
                  </button>
                </div>
              </div>
            )}

            {/* Comments Section */}
            {post && (
              <div className="card shadow mb-4">
                <div className="card-header bg-white">
                  <h5 className="mb-0">
                    <i className="bi bi-chat-text me-2"></i>
                    Comments ({post.comments_count || 0})
                  </h5>
                </div>
                
                {/* Add Comment Form */}
                <div className="card-body border-bottom">
                  <div className="d-flex align-items-start">
                    <img 
                      src={user?.profile_image || 'https://i.pravatar.cc/40'} 
                      className="rounded-circle me-3"
                      alt="You"
                      style={{ width: '45px', height: '45px', objectFit: 'cover' }}
                    />
                    <div className="flex-grow-1">
                      <textarea
                        id="commentInput"
                        className="form-control"
                        rows="3"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Write a comment..."
                        disabled={commentLoading}
                        style={{ resize: 'none' }}
                      />
                      <div className="d-flex justify-content-end mt-2">
                        <button 
                          type="button"
                          className="btn btn-outline-secondary me-2"
                          onClick={() => setNewComment('')}
                          disabled={commentLoading || !newComment.trim()}
                        >
                          Clear
                        </button>
                        <button 
                          className="btn btn-primary"
                          onClick={handleAddComment}
                          disabled={commentLoading || !newComment.trim()}
                        >
                          {commentLoading ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2"></span>
                              Posting...
                            </>
                          ) : (
                            'Post Comment'
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Comments List */}
                <div className="card-body">
                  {comments.length === 0 ? (
                    <div className="text-center py-4 text-muted">
                      <i className="bi bi-chat fs-1 mb-3"></i>
                      <p className="mb-0">No comments yet. Be the first to comment!</p>
                    </div>
                  ) : (
                    <div className="comments-list">
                      {comments.map(comment => {
                        const isCommentAuthor = comment.author?.id === user?.id;
                        const isPostAuthor = post.author?.id === user?.id;
                        const canDelete = isCommentAuthor || isPostAuthor;
                        
                        return (
                          <div key={comment.id} className="mb-3 pb-3 border-bottom">
                            <div className="d-flex justify-content-between align-items-start">
                              <div className="d-flex flex-grow-1">
                                <img 
                                  src={comment.author?.profile_image || 'https://i.pravatar.cc/40'} 
                                  className="rounded-circle me-3"
                                  alt={comment.author?.name}
                                  style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                                />
                                <div className="flex-grow-1">
                                  <div className="d-flex align-items-center mb-1">
                                    <h6 className="mb-0 fw-bold me-2">
                                      {comment.author?.name || 'Unknown User'}
                                      {isCommentAuthor && (
                                        <span className="badge bg-primary ms-2">You</span>
                                      )}
                                    </h6>
                                    <small className="text-muted">
                                      {formatDate(comment.created_at)}
                                    </small>
                                  </div>
                                  <p className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                                    {comment.body}
                                  </p>
                                </div>
                              </div>
                              
                              {canDelete && (
                                <button 
                                  className="btn btn-sm btn-outline-danger ms-2"
                                  onClick={() => handleDeleteComment(comment.id)}
                                  disabled={deletingComment === comment.id}
                                >
                                  {deletingComment === comment.id ? (
                                    <span className="spinner-border spinner-border-sm"></span>
                                  ) : (
                                    <i className="bi bi-trash"></i>
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Custom CSS - Reuse from Home */}
      <style>
        {`
          .btn:hover {
            background-color: #f2f2f2;
          }
        `}
      </style>
    </div>
  );
};

export default PostDetails;