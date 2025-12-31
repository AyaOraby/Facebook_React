import { useState } from 'react';
import { REACTION_TYPES } from '../constants/reactions';

export const useReactions = () => {
  const [reactions, setReactions] = useState({});
  const [showReactions, setShowReactions] = useState({});
  const [hoveredReaction, setHoveredReaction] = useState(null);

  const handleReaction = (postId, reactionType) => {
    setReactions(prev => ({
      ...prev,
      [postId]: reactionType
    }));
    
    setShowReactions(prev => ({
      ...prev,
      [postId]: false
    }));
  };

  const toggleReactionPicker = (postId) => {
    setShowReactions(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  const getCurrentReaction = (postId) => {
    return reactions[postId] || null;
  };

  const getReactionDisplay = (postId) => {
    const reaction = getCurrentReaction(postId);
    if (!reaction) return 'Like';
    return REACTION_TYPES[reaction].label;
  };

  const getReactionIcon = (postId) => {
    const reaction = getCurrentReaction(postId);
    if (!reaction) return 'bi-hand-thumbs-up';
    return REACTION_TYPES[reaction].icon;
  };

  const getReactionColor = (postId) => {
    const reaction = getCurrentReaction(postId);
    if (!reaction) return '#65676b';
    return REACTION_TYPES[reaction].color;
  };

  return {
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
    reactionTypes: REACTION_TYPES
  };
};