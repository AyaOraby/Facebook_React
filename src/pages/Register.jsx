import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    image: null
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, image: file }));
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Name is required');
      return false;
    }
    if (!formData.username.trim()) {
      setError('Username is required');
      return false;
    }
    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!formData.password) {
      setError('Password is required');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('username', formData.username);
      data.append('email', formData.email);
      data.append('password', formData.password);
      if (formData.image) {
        data.append('image', formData.image);
      }
      
      const response = await authAPI.register(data);
      const { token, user } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      navigate('/home');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-light min-vh-100 d-flex align-items-center justify-content-center" style={{ backgroundColor: '#f0f2f5' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-10 col-lg-8">
            {/* Header Section */}
            <div className="text-center mb-4">
              <h1 className="text-primary fw-bold" style={{ 
                fontSize: '3.5rem', 
                letterSpacing: '-1px',
                cursor: 'pointer'
              }} onClick={() => navigate('/')}>
                facebook
              </h1>
              <h2 className="text-dark fw-normal mt-3 mb-2" style={{ fontSize: '1.5rem' }}>
                Create a new account
              </h2>
              <p className="text-muted" style={{ fontSize: '0.95rem' }}>
                It's quick and easy.
              </p>
            </div>
            
            {/* Registration Form Card */}
            <div className="card shadow-lg mx-auto" style={{ 
              maxWidth: '432px',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0, 0, 0, .1), 0 8px 16px rgba(0, 0, 0, .1)'
            }}>
              <div className="card-body p-4">
                {error && (
                  <div className="alert alert-danger alert-dismissible fade show d-flex align-items-center mb-4 py-2" style={{ fontSize: '0.9rem' }}>
                    <i className="bi bi-exclamation-triangle-fill me-2"></i>
                    <div className="flex-grow-1">{error}</div>
                    <button 
                      type="button" 
                      className="btn-close p-2" 
                      onClick={() => setError('')}
                      style={{ fontSize: '0.7rem' }}
                    ></button>
                  </div>
                )}
                
                {/* Profile Picture Upload */}
                <div className="text-center mb-4">
                  <div className="position-relative d-inline-block">
                    <img
                      src={imagePreview ||'person.png'}
                      alt="Profile preview"
                      className="rounded-circle shadow-sm"
                      style={{ 
                        width: '120px', 
                        height: '120px', 
                        objectFit: 'cover',
                        border: '4px solid white',
                        boxShadow: '0 0 0 1px #dddfe2'
                      }}
                    />
                    <label 
                      htmlFor="profileImage"
                      className="position-absolute bottom-0 end-0 bg-primary rounded-circle p-2 d-flex align-items-center justify-content-center"
                      style={{ 
                        cursor: 'pointer',
                        width: '36px',
                        height: '36px',
                        border: '3px solid white'
                      }}
                    >
                      <i className="bi bi-camera-fill text-white" style={{ fontSize: '0.9rem' }}></i>
                    </label>
                    <input
                      type="file"
                      id="profileImage"
                      className="d-none"
                      accept="image/*"
                      onChange={handleFileChange}
                      disabled={loading}
                    />
                  </div>
                  <p className="text-muted small mt-2 mb-0">Add profile picture</p>
                </div>
                
                <hr className="my-3" />
                
                <form onSubmit={handleSubmit}>
                  <div className="row mb-3">
                    <div className="col-12 mb-3">
                      <input
                        type="text"
                        className="form-control"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Full name"
                        disabled={loading}
                        style={{
                          borderRadius: '5px',
                          fontSize: '0.9375rem',
                          padding: '11px',
                          height: '40px'
                        }}
                      />
                    </div>
                    
                    <div className="col-12 mb-3">
                      <input
                        type="text"
                        className="form-control"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        placeholder="Username"
                        disabled={loading}
                        style={{
                          borderRadius: '5px',
                          fontSize: '0.9375rem',
                          padding: '11px',
                          height: '40px'
                        }}
                      />
                    </div>
                    
                    <div className="col-12 mb-3">
                      <input
                        type="email"
                        className="form-control"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Email address"
                        disabled={loading}
                        style={{
                          borderRadius: '5px',
                          fontSize: '0.9375rem',
                          padding: '11px',
                          height: '40px'
                        }}
                      />
                    </div>
                    
                    <div className="col-12 mb-3 position-relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        className="form-control"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="New password"
                        disabled={loading}
                        style={{
                          borderRadius: '5px',
                          fontSize: '0.9375rem',
                          padding: '11px 40px 11px 11px',
                          height: '40px'
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-link position-absolute end-0 top-50 translate-middle-y me-3"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{ 
                          textDecoration: 'none', 
                          color: '#1877f2', 
                          padding: 0,
                          fontSize: '0.8rem'
                        }}
                      >
                        <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                      </button>
                    </div>
                    
                    <div className="col-12 mb-4">
                      <input
                        type={showPassword ? "text" : "password"}
                        className="form-control"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Confirm password"
                        disabled={loading}
                        style={{
                          borderRadius: '5px',
                          fontSize: '0.9375rem',
                          padding: '11px',
                          height: '40px'
                        }}
                      />
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <button 
                      type="submit" 
                      className="btn btn-success w-100 fw-bold"
                      disabled={loading}
                      style={{
                        height: '36px',
                        fontSize: '1.125rem',
                        borderRadius: '6px',
                        backgroundColor: '#42b72a',
                        border: 'none'
                      }}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Signing Up...
                        </>
                      ) : (
                        'Sign Up'
                      )}
                    </button>
                  </div>
                  
                  <div className="text-center mb-3">
                    <Link 
                      to="/" 
                      className="text-decoration-none fw-bold"
                      style={{ 
                        color: '#1877f2', 
                        fontSize: '0.95rem'
                      }}
                    >
                      Already have an account?
                    </Link>
                  </div>
                </form>
                
                {/* Terms and Conditions */}
                <div className="text-center mt-4 pt-3" style={{ borderTop: '1px solid #dadde1' }}>
                  <p className="mb-0" style={{ fontSize: '0.75rem', lineHeight: '1.5' }}>
                    By clicking Sign Up, you agree to our{' '}
                    <a href="#" className="text-decoration-none" style={{ color: '#1877f2' }}>Terms</a>,{' '}
                    <a href="#" className="text-decoration-none" style={{ color: '#1877f2' }}>Data Policy</a> and{' '}
                    <a href="#" className="text-decoration-none" style={{ color: '#1877f2' }}>Cookie Policy</a>.
                    You may receive SMS notifications from us and can opt out at any time.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Create a Page Link */}
            <div className="text-center mt-4">
              <p className="mb-0" style={{ fontSize: '0.9rem' }}>
                <Link 
                  to="/create-page" 
                  className="text-decoration-none fw-bold"
                  style={{ color: '#1c1e21' }}
                >
                  Create a Page
                </Link>
                <span className="text-muted ms-1">for a celebrity, brand or business.</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Custom CSS */}
      <style>
        {`
          .btn-success:hover {
            background-color: #36a420 !important;
          }
          
          .form-control:focus {
            border-color: #1877f2;
            box-shadow: 0 0 0 2px rgba(24, 119, 242, 0.2);
          }
          
          a:hover {
            text-decoration: underline;
          }
          
          #profileImage:hover + label {
            background-color: #166fe5 !important;
          }
          
          @media (max-width: 768px) {
            .card {
              box-shadow: none !important;
              border: 1px solid #dadde1;
            }
            
            h1 {
              font-size: 2.5rem !important;
            }
            
            h2 {
              font-size: 1.25rem !important;
            }
          }
        `}
      </style>
    </div>
  );
};

export default Register;