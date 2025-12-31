import React from 'react';

const ReactionPicker = ({ 
  postId, 
  show, 
  onMouseLeave, 
  onReaction, 
  onHover, 
  hoveredReaction,
  reactionTypes 
}) => {
  if (!show) return null;

  return (
    <div 
      className="position-absolute bottom-100 start-0 mb-2 bg-white rounded-pill shadow-lg p-2"
      style={{ zIndex: 1000, minWidth: '250px' }}
      onMouseLeave={onMouseLeave}
    >
      <div className="d-flex gap-1">
        {Object.entries(reactionTypes).map(([key, reaction]) => (
          <button
            key={key}
            className="btn btn-light rounded-circle p-1 reaction-hover"
            style={{ 
              width: '40px', 
              height: '40px',
              fontSize: '1.5rem',
              transition: 'transform 0.2s'
            }}
            onMouseEnter={() => onHover(key)}
            onClick={() => onReaction(postId, key)}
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
  );
};

export default ReactionPicker;