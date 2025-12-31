import React from 'react';

const PostActions = ({
  postId,
  onLike,
  onComment,
  onShare,
  reactionDisplay,
  reactionIcon,
  reactionColor,
  onMouseEnter
}) => {
  return (
    <div className="row text-center m-0">
      <div className="col-4 p-0 position-relative">
        <button 
          className={`btn w-100 border-0 rounded-0`}
          style={{ color: reactionColor }}
          onMouseEnter={onMouseEnter}
          onClick={onLike}
        >
          <i className={`bi ${reactionIcon} me-2`}></i>
          {reactionDisplay}
        </button>
      </div>
      <div className="col-4 p-0">
        <button 
          className="btn btn-light w-100 border-0 rounded-0 text-muted"
          onClick={onComment}
        >
          <i className="bi bi-chat me-2"></i>
          Comment
        </button>
      </div>
      <div className="col-4 p-0">
        <button 
          className="btn btn-light w-100 border-0 rounded-0 text-muted"
          onClick={onShare}
        >
          <i className="bi bi-share me-2"></i>
          Share
        </button>
      </div>
    </div>
  );
};

export default PostActions;