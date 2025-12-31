import React from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDate } from '../../utils/dateFormatter';
import ReactionPicker from '../common/ReactionPicker';
import PostActions from './PostActions';

const PostCard = ({ 
  post, 
  currentUser, 
  onDelete, 
  onEdit,  // Add onEdit prop
  onShare, 
  reactions,
  showReactions,
  hoveredReaction,
  onReaction,
  onToggleReactionPicker,
  onHoverReaction,
  getReactionDisplay,
  getReactionIcon,
  getReactionColor,
  getCurrentReaction,
  reactionTypes 
}) => {
  const navigate = useNavigate();

  return (
    <div className="card shadow mb-4">
      {/* Post Header */}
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
            <h6 
              className="mb-0 fw-bold" 
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(`/profile/${post.author.id}`)}
            >
              {post.author.name}
            </h6>
            <small className="text-muted">
              {formatDate(post.created_at)} · 
              {post.privacy === 'private' ? (
                <i className="bi bi-lock ms-1" title="Private post - Only visible in profile"></i>
              ) : (
                <i className="bi bi-globe ms-1"></i>
              )}
            </small>
          </div>
        </div>
        
        {/* Show both Edit and Delete buttons for post owner */}
        {currentUser && post.author.id === currentUser.id && (
          <div className="d-flex gap-2">
            {/* Edit Button */}
            {/* <button 
              className="btn btn-sm btn-outline-primary"
              onClick={() => onEdit && onEdit(post)}
              title="Edit Post"
            >
              <i className="bi bi-pencil"></i>
            </button> */}
            
            {/* Delete Button */}
            <button 
              className="btn btn-sm btn-outline-danger"
              onClick={() => onDelete && onDelete(post.id)}
              title="Delete Post"
            >
              <i className="bi bi-trash"></i>
            </button>
          </div>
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
              {post.comments_count} comments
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
        <ReactionPicker
          postId={post.id}
          show={showReactions[post.id]}
          onMouseLeave={() => onToggleReactionPicker(post.id)}
          onReaction={onReaction}
          onHover={onHoverReaction}
          hoveredReaction={hoveredReaction}
          reactionTypes={reactionTypes}
        />
        
        <PostActions
          postId={post.id}
          onLike={() => {
            if (!getCurrentReaction(post.id)) {
              onReaction(post.id, 'like');
            } else {
              onReaction(post.id, null);
            }
          }}
          onComment={() => navigate(`/post/${post.id}`)}
          onShare={() => onShare(post)}
          reactionDisplay={getReactionDisplay(post.id)}
          reactionIcon={getReactionIcon(post.id)}
          reactionColor={getReactionColor(post.id)}
          onMouseEnter={() => onToggleReactionPicker(post.id)}
        />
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
  );
};

export default PostCard;