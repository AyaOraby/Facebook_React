import React from 'react';
import PostCard from './PostCard';

const PostList = ({ 
  posts, 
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
  if (posts.length === 0) {
    return (
      <div className="card shadow">
        <div className="card-body text-center py-5">
          <i className="bi bi-newspaper display-1 text-muted mb-3"></i>
          <h4 className="text-muted">No posts yet</h4>
          <p className="text-muted mb-4">Be the first to share something!</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {posts.map(post => (
        <PostCard
          key={post.id}
          post={post}
          currentUser={currentUser}
          onDelete={onDelete}
          onEdit={onEdit}  // Pass onEdit to PostCard
          onShare={onShare}
          reactions={reactions}
          showReactions={showReactions}
          hoveredReaction={hoveredReaction}
          onReaction={onReaction}
          onToggleReactionPicker={onToggleReactionPicker}
          onHoverReaction={onHoverReaction}
          getReactionDisplay={getReactionDisplay}
          getReactionIcon={getReactionIcon}
          getReactionColor={getReactionColor}
          getCurrentReaction={getCurrentReaction}
          reactionTypes={reactionTypes}
        />
      ))}
    </>
  );
};

export default PostList;