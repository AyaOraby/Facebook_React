import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { authAPI, usersAPI, postsAPI } from '../services/api';
import Post from '../components/Post';
import Alert from '../components/common/Alert';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Profile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('posts');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editing, setEditing] = useState(false);
  const [alert, setAlert] = useState(null);
  
  // Edit form states
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  // Logout function
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.clear();
    navigate('/', { replace: true });
    window.location.reload();
  };

  useEffect(() => {
    // Check if user is logged in
    const user = authAPI.getCurrentUser();
    const token = localStorage.getItem('token');
    
    if (!user || !token) {
      navigate('/');
    } else {
      setCurrentUser(user);
      fetchProfile();
      fetchPosts();
    }
  }, [userId, navigate]);

  const fetchProfile = async () => {
    try {
      const response = await usersAPI.getById(userId);
      const userData = response.data.data;
      setProfileUser(userData);
      
      // Initialize form fields
      setName(userData.name || '');
      setUsername(userData.username || '');
      setBio(userData.bio || '');
      setImagePreview(userData.profile_image || '');
    } catch (err) {
      setError('Failed to load profile');
      console.error('Error fetching profile:', err);
    }
  };

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await postsAPI.getUserPosts(userId);
      setPosts(response.data.data);
      setError('');
    } catch (err) {
      setError('Failed to load posts');
      console.error('Error fetching posts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (postId) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await postsAPI.delete(postId);
        setPosts(posts.filter(post => post.id !== postId));
        showAlert('Post deleted successfully', 'success');
      } catch (err) {
        showAlert('Failed to delete post. Please try again.', 'danger');
      }
    }
  };

  const showAlert = (message, type) => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 3000);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showAlert('Image size should be less than 5MB', 'danger');
        return;
      }
      
      // Check file type
      if (!file.type.match('image.*')) {
        showAlert('Please select an image file', 'danger');
        return;
      }
      
      setProfileImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    
    if (!name.trim()) {
      showAlert('Name is required', 'danger');
      return;
    }
    
    if (!username.trim()) {
      showAlert('Username is required', 'danger');
      return;
    }
    
    setEditing(true);
    
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('username', username);
      formData.append('bio', bio);
      
      // Only append image if changed
      if (profileImage) {
        formData.append('image', profileImage);
      }
      
      // Add _method for Laravel to treat as PUT
      formData.append('_method', 'PUT');
      
      const response = await usersAPI.update(userId, formData);
      
      // Update current user in localStorage if it's the current user's profile
      if (currentUser.id === parseInt(userId)) {
        const updatedUser = {
          ...currentUser,
          name: name,
          username: username,
          profile_image: response.data.data.profile_image || currentUser.profile_image,
          bio: bio
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setCurrentUser(updatedUser);
        authAPI.updateCurrentUser(updatedUser);
      }
      
      // Update profile user state
      setProfileUser(response.data.data);
      
      // Close modal and reset form
      setShowEditModal(false);
      setProfileImage(null);
      showAlert('Profile updated successfully!', 'success');
      
    } catch (err) {
      console.error('Error updating profile:', err);
      
      // Handle specific error messages
      if (err.response?.data?.errors) {
        const errors = err.response.data.errors;
        const firstError = Object.values(errors)[0][0];
        showAlert(firstError, 'danger');
      } else {
        showAlert('Failed to update profile. Please try again.', 'danger');
      }
    } finally {
      setEditing(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isOwnProfile = currentUser && profileUser && currentUser.id === profileUser.id;

  if (loading && !profileUser) {
    return <LoadingSpinner fullPage message="Loading profile..." />;
  }

  if (!profileUser) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger text-center">
          User not found
          <button 
            className="btn btn-link"
            onClick={() => navigate('/home')}
          >
            Go back home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-light">
      {/* Alert */}
      <Alert 
        message={alert?.message} 
        type={alert?.type} 
        onClose={() => setAlert(null)} 
      />

      {/* Navbar - Same as Home.jsx */}
      <nav className="navbar navbar-light bg-white shadow-sm border-bottom fixed-top">
        <div className="container">
          <div className="d-flex align-items-center">
               <button 
          onClick={() => navigate('/home')}
          title="Home"
          className="border-0 bg-transparent p-0"
        >
          <div className="d-flex align-items-center">
            <h2 className="text-primary mb-0">
              <i className="bi bi-facebook me-2"></i>
              Facebook 
            </h2>
          </div>
        </button>
          </div>
          
          <div className="d-flex align-items-center gap-3">
            <div className="dropdown">
              <button 
                className="btn btn-light d-flex align-items-center rounded-pill"
                type="button"
                data-bs-toggle="dropdown"
              >
                <img 
                  src={currentUser?.profile_image || 'https://i.pravatar.cc/40'} 
                  className="rounded-circle me-2"
                  alt="Profile"
                  style={{ width: '40px', height: '40px', objectFit: 'cover', cursor: 'pointer' }}
                  onClick={() => navigate(`/profile/${currentUser?.id}`)}
                />
                <span className="me-2">{currentUser?.name}</span>
                <i className="bi bi-caret-down-fill"></i>
              </button>
              <ul className="dropdown-menu">
                <li>
                  <button 
                    className="dropdown-item"
                    onClick={() => navigate(`/profile/${currentUser?.id}`)}
                  >
                    <i className="bi bi-person me-2"></i>
                    Profile
                  </button>
                </li>
                <li>
                  <button 
                    className="dropdown-item"
                    onClick={() => navigate('/home')}
                  >
                    <i className="bi bi-house me-2"></i>
                    Home
                  </button>
                </li>
                <li><hr className="dropdown-divider" /></li>
                <li>
                  <button 
                    className="dropdown-item text-danger"
                    onClick={logout}
                  >
                    <i className="bi bi-box-arrow-right me-2"></i>
                    Logout
                  </button>
                </li>
              </ul>
            </div>
            
            <button 
              className="btn btn-outline-danger d-flex align-items-center d-none d-md-flex"
              onClick={logout}
            >
              <i className="bi bi-box-arrow-right me-2"></i>
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Profile Header */}
      <div className="bg-white shadow-sm mt-5 pt-4"> {/* Added mt-5 pt-4 for navbar spacing */}
        <div className="container">
          {/* Cover Photo */}
          <div 
            className="cover-photo"
            style={{
              height: '320px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '0 0 8px 8px',
              position: 'relative'
            }}
          >
            {/* {isOwnProfile && (
              <div className="position-absolute bottom-0 end-0 m-3">
                <button className="btn btn-light btn-sm rounded-pill">
                  <i className="bi bi-camera me-2"></i>
                  Edit cover photo
                </button>
              </div>
            )} */}
          </div>
          
          {/* Profile Info */}
          <div className="row align-items-end" style={{ marginTop: '-70px', position: 'relative', zIndex: 1 }}>
            <div className="col-md-3 text-center position-relative">
              <div style={{ position: 'relative', display: 'inline-block' }}>
                <img
                  src={profileUser.profile_image || 'https://i.pravatar.cc/168'}
                  className="rounded-circle border-4 border-white shadow"
                  alt={profileUser.username}
                  style={{ 
                    width: '168px', 
                    height: '168px', 
                    objectFit: 'cover',
                    marginBottom: '20px'
                  }}
                />
                {/* {isOwnProfile && (
                  <button 
                    className="btn btn-primary btn-sm rounded-circle position-absolute bottom-0 end-0"
                    style={{ 
                      width: '40px', 
                      height: '40px',
                      cursor: 'pointer'
                    }}
                    onClick={() => document.getElementById('profileImageInput').click()}
                    title="Change profile picture"
                  >
                    <i className="bi bi-camera"></i>
                  </button>
                )} */}
              </div>
              <input
                type="file"
                id="profileImageInput"
                className="d-none"
                accept="image/*"
                onChange={handleFileSelect}
              />
            </div>
            
            <div className="col-md-9 pb-4">
              <h1 className="fw-bold mb-1">{profileUser.name}</h1>
              <p className="text-muted mb-1">@{profileUser.username}</p>
              
              {profileUser.bio && (
                <p className="mb-3 text-muted">{profileUser.bio}</p>
              )}
              
              <div className="d-flex gap-5 mb-3">
                <div>
                  <h4 className="mb-0">{profileUser.posts_count || 0}</h4>
                  <small className="text-muted">Posts</small>
                </div>
                <div>
                  <h4 className="mb-0">{profileUser.comments_count || 0}</h4>
                  <small className="text-muted">Comments</small>
                </div>
                {/* <div>
                  <h4 className="mb-0">{profileUser.followers_count || 0}</h4>
                  <small className="text-muted">Followers</small>
                </div> */}
                {/* <div>
                  <h4 className="mb-0">{profileUser.following_count || 0}</h4>
                  <small className="text-muted">Following</small>
                </div> */}
              </div>
              
              {/* <div className="d-flex gap-2">
                {isOwnProfile ? (
                  <>
                    <button 
                      className="btn btn-primary"
                      onClick={() => setShowEditModal(true)}
                    >
                      <i className="bi bi-pencil me-2"></i>
                      Edit Profile
                    </button>
                    <button className="btn btn-outline-secondary">
                      <i className="bi bi-camera me-2"></i>
                      Add Cover Photo
                    </button>
                    <button 
                      className="btn btn-outline-primary"
                      onClick={() => navigate('/home')}
                    >
                      <i className="bi bi-house me-2"></i>
                      Back to Home
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn btn-primary">
                      <i className="bi bi-person-plus me-2"></i>
                      Follow
                    </button>
                    <button className="btn btn-outline-primary">
                      <i className="bi bi-chat me-2"></i>
                      Message
                    </button>
                    <button 
                      className="btn btn-outline-secondary"
                      onClick={() => navigate('/home')}
                    >
                      <i className="bi bi-house me-2"></i>
                      Back to Home
                    </button>
                  </>
                )}
              </div> */}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white shadow-sm border-top">
        <div className="container">
          <div className="d-flex">
            <button 
              className={`btn py-3 px-4 ${activeTab === 'posts' ? 'border-bottom border-primary text-primary' : 'text-muted'}`}
              onClick={() => setActiveTab('posts')}
            >
              <i className="bi bi-grid-3x3-gap me-2"></i>
              Posts
            </button>
            <button 
              className={`btn py-3 px-4 ${activeTab === 'about' ? 'border-bottom border-primary text-primary' : 'text-muted'}`}
              onClick={() => setActiveTab('about')}
            >
              <i className="bi bi-info-circle me-2"></i>
              About
            </button>
            <button 
              className={`btn py-3 px-4 ${activeTab === 'friends' ? 'border-bottom border-primary text-primary' : 'text-muted'}`}
              onClick={() => setActiveTab('friends')}
            >
              <i className="bi bi-people me-2"></i>
              Friends
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-4">
        <div className="row">
          {/* Left Column - About Info */}
          <div className="col-md-4 mb-4">
            <div className="card shadow">
            
            </div>
          </div>
          
          {/* Right Column - Dynamic Content based on active tab */}
          <div className="col-md-8">
            {error && (
              <div className="alert alert-danger">
                {error}
                <button 
                  className="btn btn-sm btn-outline-danger ms-3"
                  onClick={fetchPosts}
                >
                  Try Again
                </button>
              </div>
            )}
            
            {/* Posts Tab */}
            {activeTab === 'posts' && (
              loading ? (
                <LoadingSpinner message="Loading posts..." />
              ) : posts.length === 0 ? (
                <div className="card shadow">
                  <div className="card-body text-center py-5">
                    <i className="bi bi-newspaper display-1 text-muted mb-3"></i>
                    <h4 className="text-muted">No posts yet</h4>
                    <p className="text-muted">
                      {isOwnProfile 
                        ? "You haven't created any posts yet." 
                        : `${profileUser.username} hasn't created any posts yet.`}
                    </p>
         
                  </div>
                </div>
              ) : (
                <div>
                  <h4 className="mb-4">
                    {isOwnProfile ? 'Your Posts' : `${profileUser.name}'s Posts`}
                  </h4>
                  {posts.map(post => (
                    <Post
                      key={post.id}
                      post={post}
                      currentUser={currentUser}
                      onDelete={handleDeletePost}
                    />
                  ))}
                </div>
              )
            )}
            
            {/* About Tab */}
            {activeTab === 'about' && (
              <div className="card shadow">
                <div className="card-body">
                  <h4 className="mb-4">About {profileUser.name}</h4>
                  
                  <div className="mb-4">
                    <h5 className="mb-3">
                      <i className="bi bi-info-circle me-2"></i>
                       Information
                    </h5>
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <div className="d-flex align-items-center">
                          <i className="bi bi-person me-2 text-muted"></i>
                          <div>
                            <small className="text-muted">Full Name</small>
                            <p className="mb-0 fw-bold">{profileUser.name}</p>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6 mb-3">
                        <div className="d-flex align-items-center">
                          <i className="bi bi-at me-2 text-muted"></i>
                          <div>
                            <small className="text-muted">Username</small>
                            <p className="mb-0 fw-bold">@{profileUser.username}</p>
                          </div>
                        </div>
                      </div>
                      {/* <div className="col-md-6 mb-3">
                        <div className="d-flex align-items-center">
                          <i className="bi bi-envelope me-2 text-muted"></i>
                          <div>
                            <small className="text-muted">Email</small>
                            <p className="mb-0 fw-bold">{profileUser.email || 'Not provided'}</p>
                          </div>
                        </div>
                      </div> */}
                      {/* <div className="col-md-6 mb-3">
                        <div className="d-flex align-items-center">
                          <i className="bi bi-calendar me-2 text-muted"></i>
                          <div>
                            <small className="text-muted">Member Since</small>
                            <p className="mb-0 fw-bold">{formatDate(profileUser.created_at)}</p>
                          </div>
                        </div>
                      </div> */}
                    </div>
                  </div>
                  
                  {profileUser.bio && (
                    <div className="mb-4">
                      <h5 className="mb-3">
                        <i className="bi bi-chat-square-text me-2"></i>
                        Bio
                      </h5>
                      <div className="bg-light p-3 rounded">
                        <p className="mb-0">{profileUser.bio}</p>
                      </div>
                    </div>
                  )}
                  
                  <div className="mb-4">
                    <h5 className="mb-3">
                      <i className="bi bi-bar-chart me-2"></i>
                      Activity Stats
                    </h5>
                    <div className="row text-center">
                      <div className="col-3">
                        <div className="border rounded p-3">
                          <h3 className="text-primary">{profileUser.posts_count || 0}</h3>
                          <small>Posts</small>
                        </div>
                      </div>
                      <div className="col-3">
                        <div className="border rounded p-3">
                          <h3 className="text-primary">{profileUser.comments_count || 0}</h3>
                          <small>Comments</small>
                        </div>
                      </div>
                      <div className="col-3">
                        <div className="border rounded p-3">
                          <h3 className="text-primary">{profileUser.followers_count || 0}</h3>
                          <small>Followers</small>
                        </div>
                      </div>
                      <div className="col-3">
                        <div className="border rounded p-3">
                          <h3 className="text-primary">{profileUser.following_count || 0}</h3>
                          <small>Following</small>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Friends Tab */}
            {activeTab === 'friends' && (
              <div className="card shadow">
                <div className="card-body">
                  <h4 className="mb-4">Friends</h4>
                  <div className="text-center py-5 text-muted">
                    <i className="bi bi-people display-1 mb-3"></i>
                    <p>Friends feature coming soon!</p>
                    <small className="d-block">This section will show friends list and friend suggestions.</small>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

   
    </div>
  );
};

export default Profile;