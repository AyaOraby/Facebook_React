import React, { useState } from 'react';

const SharePostModal = ({ 
  show, 
  user, 
  sharePost,
  onShare, 
  onClose 
}) => {
  const [shareContent, setShareContent] = useState('');
  const [sharing, setSharing] = useState(false);
  const [selectedPrivacy, setSelectedPrivacy] = useState('public');

  if (!show || !sharePost) return null;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);
    
    if (diffSec < 60) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHour < 24) return `${diffHour}h ago`;
    if (diffDay < 7) return `${diffDay}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const copyPostLink = (postId) => {
    const postLink = `${window.location.origin}/post/${postId}`;
    navigator.clipboard.writeText(postLink)
      .then(() => {
        // You can pass this alert back to parent or use a notification system
        alert('Link copied to clipboard!');
      })
      .catch(() => {
        alert('Failed to copy link');
      });
  };

  const shareToPlatform = (platform, postId) => {
    const postLink = `${window.location.origin}/post/${postId}`;
    const postTitle = 'Check out this post!';
    
    let url = '';
    
    switch(platform) {
      case 'whatsapp':
        url = `https://wa.me/?text=${encodeURIComponent(postTitle + ' ' + postLink)}`;
        break;
      case 'facebook':
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postLink)}`;
        break;
      case 'twitter':
        url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(postLink)}&text=${encodeURIComponent(postTitle)}`;
        break;
      case 'linkedin':
        url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postLink)}`;
        break;
      case 'telegram':
        url = `https://t.me/share/url?url=${encodeURIComponent(postLink)}&text=${encodeURIComponent(postTitle)}`;
        break;
      default:
        return;
    }
    
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!shareContent.trim()) return;
    
    setSharing(true);
    try {
      const shareBody = `${shareContent}\n\nShared from ${sharePost.author.name}'s post:\n"${sharePost.body}"`;
      
      const shareData = {
        body: shareBody,
        privacy: selectedPrivacy
      };
      
      const success = await onShare(shareData);
      if (success) {
        setShareContent('');
        setSelectedPrivacy('public');
        onClose();
      }
    } catch (error) {
      console.error('Error sharing post:', error);
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content rounded-3">
          <div className="modal-header border-0">
            <h5 className="modal-title fw-bold">Share Post</h5>
            <button 
              type="button" 
              className="btn-close"
              onClick={onClose}
              disabled={sharing}
            ></button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="d-flex align-items-center mb-3">
                <img 
                  src={user?.profile_image || 'https://i.pravatar.cc/40'} 
                  className="rounded-circle me-2"
                  alt="You"
                  style={{ width: '40px', height: '40px' }}
                />
                <div>
                  <h6 className="mb-0 fw-bold">{user?.name}</h6>
                  <select 
                    className="form-select form-select-sm border-0 p-0" 
                    style={{ width: 'auto' }}
                    value={selectedPrivacy}
                    onChange={(e) => setSelectedPrivacy(e.target.value)}
                    disabled={sharing}
                  >
                    <option value="public">Public</option>
                    <option value="friends">Friends</option>
                    <option value="onlyme">Only me</option>
                  </select>
                </div>
              </div>
              
              <div className="mb-3">
                <textarea
                  className="form-control border-0"
                  rows="3"
                  value={shareContent}
                  onChange={(e) => setShareContent(e.target.value)}
                  disabled={sharing}
                  placeholder="Write something about this post..."
                  style={{ fontSize: '1rem', resize: 'none' }}
                  required
                ></textarea>
              </div>
              
              {/* Original Post Preview */}
              <div className="card border rounded-3 mb-3">
                <div className="card-body p-3">
                  <div className="d-flex align-items-center mb-2">
                    <img 
                      src={sharePost.author.profile_image || 'https://i.pravatar.cc/40'} 
                      className="rounded-circle me-2"
                      alt={sharePost.author.name}
                      style={{ width: '32px', height: '32px' }}
                    />
                    <div>
                      <small className="fw-bold d-block">{sharePost.author.name}</small>
                      <small className="text-muted">{formatDate(sharePost.created_at)}</small>
                    </div>
                  </div>
                  <p className="mb-2" style={{ fontSize: '0.9rem' }}>{sharePost.body}</p>
                  
                  {sharePost.image && (
                    <img 
                      src={sharePost.image} 
                      className="img-fluid rounded"
                      alt="Shared post"
                      style={{ maxHeight: '200px', objectFit: 'cover' }}
                    />
                  )}
                  
                  {sharePost.tags && sharePost.tags.length > 0 && (
                    <div className="mt-2">
                      {sharePost.tags.map(tag => (
                        <span 
                          key={tag.id}
                          className="badge bg-light text-dark me-1"
                          style={{ fontSize: '0.7rem' }}
                        >
                          #{tag.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              
              {/* Share Options */}
              {/* <div className="card border rounded-3 mb-3">
                <div className="card-body p-3">
                  <h6 className="mb-3">Share to</h6>
                  <div className="d-flex flex-wrap gap-2">
                    <button 
                      type="button"
                      className="btn btn-light border rounded-pill d-flex align-items-center"
                      onClick={() => shareToPlatform('whatsapp', sharePost.id)}
                      disabled={sharing}
                    >
                      <i className="bi bi-whatsapp text-success me-2"></i>
                      WhatsApp
                    </button>
                    <button 
                      type="button"
                      className="btn btn-light border rounded-pill d-flex align-items-center"
                      onClick={() => shareToPlatform('facebook', sharePost.id)}
                      disabled={sharing}
                    >
                      <i className="bi bi-facebook text-primary me-2"></i>
                      Facebook
                    </button>
                    <button 
                      type="button"
                      className="btn btn-light border rounded-pill d-flex align-items-center"
                      onClick={() => shareToPlatform('twitter', sharePost.id)}
                      disabled={sharing}
                    >
                      <i className="bi bi-twitter text-info me-2"></i>
                      Twitter
                    </button>
                    <button 
                      type="button"
                      className="btn btn-light border rounded-pill d-flex align-items-center"
                      onClick={() => copyPostLink(sharePost.id)}
                      disabled={sharing}
                    >
                      <i className="bi bi-link-45deg text-secondary me-2"></i>
                      Copy Link
                    </button>
                  </div>
                </div>
              </div> */}
            </div>
            
            <div className="modal-footer border-0">
              <button 
                type="button" 
                className="btn btn-outline-secondary rounded-pill me-2"
                onClick={onClose}
                disabled={sharing}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-primary rounded-pill"
                disabled={sharing || !shareContent.trim()}
              >
                {sharing ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Sharing...
                  </>
                ) : (
                  'Share Now'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SharePostModal;