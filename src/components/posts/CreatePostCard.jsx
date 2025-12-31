import React from 'react';

const CreatePostCard = ({ user, onCreatePost }) => {
  return (
    <div className="card shadow mb-4">
      <div className="card-body">
        <div className="d-flex align-items-center mb-3">
          <img 
            src={user?.profile_image || 'https://i.pravatar.cc/40'} 
            className="rounded-circle me-3"
            alt="You"
            style={{ width: '50px', height: '50px', objectFit: 'cover', cursor: 'pointer' }}
          />
          <button 
            className="btn btn-light text-start flex-grow-1"
            onClick={onCreatePost}
            style={{ 
              border: '1px solid #ddd',
              borderRadius: '50px',
              padding: '10px 20px',
              color: '#65676b'
            }}
          >
            What's on your mind, {user?.name}?
          </button>
        </div>
        
        <hr className="my-3" />
        
        <div className="row text-center">
          <div className="col-4">
           
          </div>
          <div className="col-4">
          
          </div>
         
        </div>
      </div>
    </div>
  );
};

export default CreatePostCard;