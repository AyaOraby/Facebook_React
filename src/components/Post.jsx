import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDate } from '../utils/dateFormatter';

const Post = ({ post, currentUser, onDelete }) => {
  const navigate = useNavigate();
  const [showReactions, setShowReactions] = useState(false);
  const [currentReaction, setCurrentReaction] = useState(null);

  const reactionTypes = {
    like: { emoji: '👍', label: 'Like', color: '#1877F2', icon: 'bi-hand-thumbs-up' },
    love: { emoji: '❤️', label: 'Love', color: '#F33E58', icon: 'bi-heart' },
    care: { emoji: '🥰', label: 'Care', color: '#F7B125', icon: 'bi-emoji-heart-eyes' },
    haha: { emoji: '😂', label: 'Haha', color: '#F7B125', icon: 'bi-emoji-laughing' },
    wow: { emoji: '😯', label: 'Wow', color: '#F7B125', icon: 'bi-emoji-surprise' },
    sad: { emoji: '😢', label: 'Sad', color: '#F7B125', icon: 'bi-emoji-tear' },
    angry: { emoji: '😠', label: 'Angry', color: '#E74C3C', icon: 'bi-emoji-angry' }
  };

  const handleReaction = (reactionType) => {
    setCurrentReaction(reactionType);
    setShowReactions(false);
  };

  const getReactionDisplay = () => {
    if (!currentReaction) return 'Like';
    return reactionTypes[currentReaction].label;
  };

  const getReactionIcon = () => {
    if (!currentReaction) return 'bi-hand-thumbs-up';
    return reactionTypes[currentReaction].icon;
  };

  const getReactionColor = () => {
    if (!currentReaction) return '#65676b';
    return reactionTypes[currentReaction].color;
  };

  const isOwnPost = currentUser && post.author && post.author.id === currentUser.id;

  return (
    <div className="card shadow mb-4">
      {/* Post Header */}
      <div className="card-header bg-white d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center">
          <img 
            src={post.author?.profile_image || 'https://i.pravatar.cc/40'} 
            className="rounded-circle me-2"
            alt={post.author?.username}
            style={{ width: '45px', height: '45px', objectFit: 'cover', cursor: 'pointer' }}
            onClick={() => post.author?.id && navigate(`/profile/${post.author.id}`)}
          />
          <div>
            <h6 
              className="mb-0 fw-bold" 
              style={{ cursor: post.author?.id ? 'pointer' : 'default' }}
              onClick={() => post.author?.id && navigate(`/profile/${post.author.id}`)}
            >
              {post.author?.name || 'Unknown User'}
            </h6>
            <small className="text-muted">
              {formatDate(post.created_at)} · 
              {post.privacy === 'private' ? (
                <i className="bi bi-lock ms-1" title="Private post"></i>
              ) : (
                <i className="bi bi-globe ms-1"></i>
              )}
            </small>
          </div>
        </div>
        
        {isOwnPost && (
          <button 
            className="btn btn-sm btn-outline-danger"
            onClick={() => onDelete(post.id)}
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
              style={{ maxHeight: '500px', objectFit: 'cover', cursor: 'pointer' }}
              onClick={() => navigate(`/post/${post.id}`)}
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
            <span 
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(`/post/${post.id}`)}
            >
              {post.comments_count || 0} comments
            </span>
          </div>
          {post.privacy === 'private' && (
            <small className="text-muted">
              <i className="bi bi-lock me-1"></i>
              Private post
            </small>
          )}
        </div>
      </div>
      
      {/* Action Buttons */}
      <div className="card-footer bg-white border-top p-0 position-relative">
        {/* Reaction Picker */}
        {showReactions && (
          <div 
            className="position-absolute bottom-100 start-0 mb-2 bg-white rounded-pill shadow-lg p-2"
            style={{ zIndex: 1000, minWidth: '250px' }}
            onMouseLeave={() => setShowReactions(false)}
          >
            <div className="d-flex gap-1">
              {Object.entries(reactionTypes).map(([key, reaction]) => (
                <button
                  key={key}
                  className="btn btn-light rounded-circle p-1"
                  style={{ 
                    width: '40px', 
                    height: '40px',
                    fontSize: '1.5rem'
                  }}
                  onClick={() => handleReaction(key)}
                  title={reaction.label}
                >
                  {reaction.emoji}
                </button>
              ))}
            </div>
          </div>
        )}
        
        <div className="row text-center m-0">
          <div className="col-4 p-0 position-relative">
            <button 
              className={`btn w-100 border-0 rounded-0`}
              style={{ color: getReactionColor() }}
              onMouseEnter={() => setShowReactions(true)}
              onClick={() => {
                if (!currentReaction) {
                  handleReaction('like');
                } else {
                  setCurrentReaction(null);
                }
              }}
            >
              <i className={`bi ${getReactionIcon()} me-2`}></i>
              {getReactionDisplay()}
            </button>
          </div>
          <div className="col-4 p-0">
            <button 
              className="btn btn-light w-100 border-0 rounded-0 text-muted"
              onClick={() => navigate(`/post/${post.id}`)}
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
    </div>
  );
};

export default Post;