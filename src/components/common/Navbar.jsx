import React from 'react';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ user, onLogout, onMessengerClick, unreadMessages = 3 }) => {
  const navigate = useNavigate();

  return (
    <nav className="navbar navbar-light bg-white shadow-sm border-bottom fixed-top">
      <div className="container">
        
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
        
        {/* Search Bar */}
        <div className="d-none d-md-flex align-items-center flex-grow-1 mx-4">
          <div className="input-group" style={{ maxWidth: '500px' }}>
            <span className="input-group-text bg-light border-0">
              <i className="bi bi-search text-muted"></i>
            </span>
            <input 
              type="text" 
              className="form-control bg-light border-0" 
              placeholder="Search Facebook..."
            />
          </div>
        </div>
        
        <div className="d-flex align-items-center">
          {/* Main Icons Group */}
          <div className="d-flex align-items-center gap-2 me-4">
            {/* Home Button */}
            <button 
              className="btn btn-light rounded-circle d-flex align-items-center justify-content-center"
              style={{ width: '40px', height: '40px' }}
              onClick={() => navigate('/home')}
              title="Home"
            >
              <i className="bi bi-house-door fs-5"></i>
            </button>
            
            {/* Messenger Button */}
            <button 
              className="btn btn-light rounded-circle d-flex align-items-center justify-content-center position-relative"
              style={{ width: '40px', height: '40px' }}
              onClick={onMessengerClick}
              title="Messenger"
            >
              <i className="bi bi-chat-dots fs-5"></i>
              {unreadMessages > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" 
                      style={{ fontSize: '0.6rem', padding: '0.2rem 0.3rem', minWidth: '16px' }}>
                  2
                </span>
              )}
            </button>
            
            {/* Clickable Profile Image */}
            <button 
              className="btn btn-light rounded-circle border-0 bg-transparent p-0"
              onClick={() => navigate(`/profile/${user?.id}`)}
              title={`Go to ${user?.name}'s profile`}
              style={{ width: '40px', height: '40px' }}
            >
              <img 
                src={user?.profile_image || 'https://i.pravatar.cc/40'} 
                className="rounded-circle"
                alt="Profile"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </button>
          </div>
          
          {/* Separator Line (Optional) */}
          <div className="vr d-none d-md-block me-4" style={{ height: '30px', opacity: 0.3 }}></div>
          
          {/* Logout Button - Spaced apart */}
          <button 
            className="btn btn-light d-flex align-items-center justify-content-center rounded-pill"
            onClick={onLogout}
            title="Log out"
            style={{ 
              padding: '6px 16px',
              border: '1px solid #dc3545',
              backgroundColor: 'rgba(220, 53, 69, 0.05)',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(220, 53, 69, 0.1)';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(220, 53, 69, 0.05)';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <i className="bi bi-box-arrow-right text-danger me-2"></i>
            <span className="d-none d-md-inline text-danger fw-medium">Logout</span>
          </button>
          
          {/* Mobile Search Button */}
          <button 
            className="btn btn-light rounded-circle d-flex align-items-center justify-content-center d-md-none ms-3"
            style={{ width: '40px', height: '40px' }}
            onClick={() => {/* Add mobile search functionality */}}
          >
            <i className="bi bi-search"></i>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;