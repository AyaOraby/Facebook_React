import React, { useState } from 'react';

const CreatePostModal = ({ 
  show, 
  user, 
  onCreatePost, 
  onClose 
}) => {
  const [postContent, setPostContent] = useState('');
  const [postImage, setPostImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [creatingPost, setCreatingPost] = useState(false);
  const [postPrivacy, setPostPrivacy] = useState('public');

  if (!show) return null;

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
    
    setCreatingPost(true);
    try {
      const postData = {
        body: postContent,
        privacy: postPrivacy,
        image: postImage
      };
      
      const success = await onCreatePost(postData);
      if (success) {
        // Clear form
        setPostContent('');
        setPostImage(null);
        setImagePreview(null);
        setPostPrivacy('public');
        onClose();
      }
    } catch (error) {
      console.error('Error creating post:', error);
    } finally {
      setCreatingPost(false);
    }
  };

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content rounded-3">
          <div className="modal-header border-0">
            <h5 className="modal-title fw-bold">Create Post</h5>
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
              disabled={creatingPost}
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
                  disabled={creatingPost}
                  placeholder="What's on your mind?"
                  style={{ fontSize: '1.25rem', resize: 'none' }}
                ></textarea>
              </div>
              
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
                    onClick={() => {
                      setImagePreview(null);
                      setPostImage(null);
                    }}
                  >
                    <i className="bi bi-x-lg"></i>
                  </button>
                </div>
              )}
              
              <div className="card border rounded-3 mb-3">
                <div className="card-body p-3">
                  <h6 className="mb-3">Add to your post</h6>
                  <div className="d-flex justify-content-around">
                    <button 
                      type="button"
                      className="btn btn-light border rounded-pill"
                      onClick={() => document.getElementById('imageInput').click()}
                      disabled={creatingPost}
                    >
                      <i className="bi bi-image text-success me-2"></i>
                      Photo/Video
                    </button>
                    {/* <button 
                      type="button" 
                      className="btn btn-light border rounded-pill"
                      disabled={creatingPost}
                    >
                      <i className="bi bi-person-plus text-primary me-2"></i>
                      Tag People
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-light border rounded-pill"
                      disabled={creatingPost}
                    >
                      <i className="bi bi-emoji-smile text-warning me-2"></i>
                      Feeling
                    </button> */}
                  </div>
                </div>
              </div>
              
              {/* Privacy Info Box */}
   
              
              <input
                type="file"
                id="imageInput"
                className="d-none"
                accept="image/*"
                onChange={handleFileSelect}
                disabled={creatingPost}
              />
            </div>
            
            <div className="modal-footer border-0">
              <button 
                type="submit" 
                className="btn btn-primary rounded-pill flex-grow-1"
                disabled={creatingPost || !postContent.trim()}
              >
                {creatingPost ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Posting...
                  </>
                ) : (
                  'Post'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreatePostModal;