import React, { useState, useEffect } from 'react';

const EditPostModal = ({ 
  show, 
  user, 
  post, 
  onUpdatePost, 
  onClose 
}) => {
  const [postContent, setPostContent] = useState('');
  const [postImage, setPostImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [updatingPost, setUpdatingPost] = useState(false);
  const [postPrivacy, setPostPrivacy] = useState('public');

  // Reset form when post changes
  useEffect(() => {
    if (post) {
      setPostContent(post.body || '');
      setPostPrivacy(post.privacy || 'public');
      setImagePreview(post.image || null);
      setPostImage(null);
    }
  }, [post]);

  if (!show || !post) return null;

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPostImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!postContent.trim()) {
      alert('Please write something to post.');
      return;
    }
    
    setUpdatingPost(true);
    try {
      const postData = {
        body: postContent,
        privacy: postPrivacy,
        image: postImage
      };
      
      const success = await onUpdatePost(post.id, postData);
      if (success) {
        // Clear form
        setPostContent('');
        setPostImage(null);
        setImagePreview(null);
        setPostPrivacy('public');
        onClose();
      }
    } catch (error) {
      console.error('Error updating post:', error);
    } finally {
      setUpdatingPost(false);
    }
  };

  const removeImage = () => {
    setPostImage(null);
    setImagePreview(post.image || null); // Reset to original image if exists
  };

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content rounded-3">
          <div className="modal-header border-0">
            <h5 className="modal-title fw-bold">Edit Post</h5>
            <button 
              type="button" 
              className="btn-close"
              onClick={() => {
                onClose();
                setPostContent('');
                setPostImage(null);
                setImagePreview(null);
                setPostPrivacy('public');
              }}
              disabled={updatingPost}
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
                <div className="flex-grow-1">
                  <h6 className="mb-0 fw-bold">{user?.name}</h6>
                  
                  {/* Privacy Selector */}
                  <div className="mt-1">
                    <div className="d-flex gap-2">
                      <div 
                        className={`d-flex align-items-center gap-1 p-1 px-2 rounded ${postPrivacy === 'public' ? 'bg-primary text-white' : 'bg-light'}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => setPostPrivacy('public')}
                      >
                        <i className="bi bi-globe"></i>
                        <small>Public</small>
                      </div>
                      
                      <div 
                        className={`d-flex align-items-center gap-1 p-1 px-2 rounded ${postPrivacy === 'private' ? 'bg-primary text-white' : 'bg-light'}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => setPostPrivacy('private')}
                      >
                        <i className="bi bi-lock"></i>
                        <small>Private</small>
                      </div>
                    </div>
                    
                    <div className="small text-muted mt-1">
                      {postPrivacy === 'public' 
                        ? 'Anyone can see this post' 
                        : 'Only visible in your profile'}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mb-3">
                <textarea
                  className="form-control border-0"
                  rows="4"
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  disabled={updatingPost}
                  placeholder="What's on your mind?"
                  style={{ fontSize: '1.25rem', resize: 'none' }}
                ></textarea>
              </div>
              
              {/* Image Preview */}
              {imagePreview && (
                <div className="mb-3 position-relative">
                  <img
                    src={imagePreview}
                    alt="Post preview"
                    className="img-fluid rounded"
                    style={{ maxHeight: '300px', objectFit: 'cover' }}
                  />
                  <button 
                    type="button"
                    className="btn btn-danger btn-sm position-absolute top-0 end-0 m-2"
                    onClick={removeImage}
                  >
                    <i className="bi bi-x-lg"></i>
                  </button>
                  <div className="position-absolute bottom-0 start-0 m-2">
                    <small className="badge bg-dark bg-opacity-75">
                      {postImage ? 'New image selected' : 'Current image'}
                    </small>
                  </div>
                </div>
              )}
              
              <div className="card border rounded-3 mb-3">
                <div className="card-body p-3">
                  <h6 className="mb-3">Edit your post</h6>
                  <div className="d-flex justify-content-around">
                    <button 
                      type="button"
                      className="btn btn-light border rounded-pill"
                      onClick={() => document.getElementById('editImageInput').click()}
                      disabled={updatingPost}
                    >
                      <i className="bi bi-image text-success me-2"></i>
                      Change Photo
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-light border rounded-pill"
                      disabled={updatingPost}
                    >
                      <i className="bi bi-tags text-primary me-2"></i>
                      Edit Tags
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-light border rounded-pill"
                      disabled={updatingPost}
                    >
                      <i className="bi bi-emoji-smile text-warning me-2"></i>
                      Add Feeling
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Privacy Info Box */}
              <div className="alert alert-info mb-3">
                <div className="d-flex align-items-start">
                  <i className="bi bi-info-circle me-2 mt-1"></i>
                  <div>
                    <small>
                      <strong>Editing Note:</strong><br />
                      • Your updated post will replace the existing one.<br />
                      • Changes are visible to users immediately.
                    </small>
                  </div>
                </div>
              </div>
              
              <input
                type="file"
                id="editImageInput"
                className="d-none"
                accept="image/*"
                onChange={handleFileSelect}
                disabled={updatingPost}
              />
            </div>
            
            <div className="modal-footer border-0">
              <button 
                type="button"
                className="btn btn-outline-secondary rounded-pill me-2"
                onClick={onClose}
                disabled={updatingPost}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-primary rounded-pill"
                disabled={updatingPost || !postContent.trim()}
              >
                {updatingPost ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Updating...
                  </>
                ) : (
                  'Update Post'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditPostModal;