import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

const Login = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.username || !formData.password) {
      setError('Please fill in all fields');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const response = await authAPI.login(formData.username, formData.password);
      const { token, user } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      navigate('/home');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{ 
      backgroundColor: '#f0f2f5',
      fontFamily: 'Helvetica, Arial, sans-serif'
    }}>
      <div className="container">
        <div className="row justify-content-center align-items-center">
          {/* Left Column - Facebook Intro */}
          <div className="col-lg-6 col-md-8 mb-5 mb-lg-0 text-center text-lg-start">
            <div className="px-lg-5 mx-lg-5">
              <h1 className="text-primary fw-bold" style={{ 
                fontSize: '4rem', 
                letterSpacing: '-1px',
                lineHeight: '1.2'
              }}>
                facebook
              </h1>
              <p className="text-dark fs-4 mt-3" style={{ 
                maxWidth: '500px',
                fontWeight: '400'
              }}>
                Facebook helps you connect and share with the people in your life.
              </p>
            </div>
          </div>
          
          {/* Right Column - Login Form */}
          <div className="col-lg-5 col-md-8">
            {/* Login Card */}
            <div className="card shadow-lg" style={{ 
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0, 0, 0, .1), 0 8px 16px rgba(0, 0, 0, .1)',
              border: 'none'
            }}>
              <div className="card-body p-4 p-md-5">
                {/* Error Message */}
                {error && (
                  <div className="alert alert-danger alert-dismissible fade show d-flex align-items-center mb-4 py-2" style={{ 
                    fontSize: '0.9rem',
                    borderRadius: '6px',
                    border: 'none'
                  }}>
                    <i className="bi bi-exclamation-triangle-fill me-2 flex-shrink-0"></i>
                    <div className="flex-grow-1 me-2">{error}</div>
                    <button 
                      type="button" 
                      className="btn-close p-1 flex-shrink-0" 
                      onClick={() => setError('')}
                      style={{ fontSize: '0.7rem' }}
                    ></button>
                  </div>
                )}
                
                <form onSubmit={handleSubmit}>
                  {/* Username/Email Input */}
                  <div className="mb-3">
                    <input
                      type="text"
                      className="form-control"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      placeholder="Email address or phone number"
                      disabled={loading}
                      style={{
                        borderRadius: '6px',
                        fontSize: '1rem',
                        padding: '14px 16px',
                        height: '52px',
                        border: '1px solid #dddfe2'
                      }}
                    />
                  </div>
                  
                  {/* Password Input with Show/Hide */}
                  <div className="mb-3 position-relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      className="form-control"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Password"
                      disabled={loading}
                      style={{
                        borderRadius: '6px',
                        fontSize: '1rem',
                        padding: '14px 45px 14px 16px',
                        height: '52px',
                        border: '1px solid #dddfe2'
                      }}
                    />
                    {formData.password && (
                      <button
                        type="button"
                        className="btn btn-link position-absolute end-0 top-50 translate-middle-y me-3 p-0"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{ 
                          textDecoration: 'none', 
                          color: '#1877f2',
                          fontSize: '0.9rem'
                        }}
                      >
                        <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                      </button>
                    )}
                  </div>
                  
                  {/* Login Button */}
                  <button 
                    type="submit" 
                    className="btn w-100 mb-3 fw-bold"
                    disabled={loading}
                    style={{
                      height: '48px',
                      fontSize: '1.25rem',
                      borderRadius: '6px',
                      backgroundColor: '#1877f2',
                      border: 'none',
                      color: 'white'
                    }}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Logging in...
                      </>
                    ) : (
                      'Log In'
                    )}
                  </button>
                  
                  {/* Forgot Password Link */}
                  <div className="text-center mb-4">
                    <a 
                      href="#" 
                      className="text-decoration-none"
                      style={{ 
                        color: '#1877f2', 
                        fontSize: '0.9rem',
                        fontWeight: '500'
                      }}
                    >
                      Forgotten password?
                    </a>
                  </div>
                  
                  {/* Divider */}
                  <div className="position-relative my-4">
                    <hr className="my-0" style={{ borderColor: '#dadde1' }} />
                    <span className="position-absolute top-50 start-50 translate-middle bg-white px-3 text-muted" 
                          style={{ fontSize: '0.9rem' }}>
                      or
                    </span>
                  </div>
                  
                  {/* Create Account Button */}
                  <div className="text-center">
                    <Link 
                      to="/register" 
                      className="btn fw-bold d-inline-flex align-items-center justify-content-center"
                      style={{
                        height: '48px',
                        fontSize: '1rem',
                        borderRadius: '6px',
                        backgroundColor: '#42b72a',
                        border: 'none',
                        color: 'white',
                        padding: '0 16px'
                      }}
                    >
                      Create New Account
                    </Link>
                  </div>
                </form>
              </div>
              
              {/* Create Page Link */}
              <div className="card-footer text-center bg-white border-0 pt-0 pb-4">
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
            
            {/* Footer Text */}
            <div className="mt-4 text-center">
              <p className="text-muted mb-0" style={{ fontSize: '0.875rem' }}>
                <strong className="text-dark">Sign Up</strong> for Facebook and connect with the people in your life.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Custom CSS */}
      <style>
        {`
          .btn:hover:not(:disabled) {
            transform: translateY(-1px);
            transition: transform 0.1s ease;
          }
          
          .btn[style*="background-color: #1877f2"]:hover:not(:disabled) {
            background-color: #166fe5 !important;
          }
          
          .btn[style*="background-color: #42b72a"]:hover:not(:disabled) {
            background-color: #36a420 !important;
          }
          
          .form-control:focus {
            border-color: #1877f2 !important;
            box-shadow: 0 0 0 2px rgba(24, 119, 242, 0.2) !important;
            outline: none;
          }
          
          a:hover {
            text-decoration: underline !important;
          }
          
          .alert {
            background-color: #ffebe8;
            color: #cc0000;
            border: 1px solid #ffccc7;
          }
          
          @media (max-width: 768px) {
            .card {
              box-shadow: none !important;
              border: 1px solid #dadde1;
            }
            
            h1 {
              font-size: 3rem !important;
            }
            
            p.fs-4 {
              font-size: 1.25rem !important;
            }
          }
          
          @media (max-width: 576px) {
            h1 {
              font-size: 2.5rem !important;
            }
            
            .container {
              padding-left: 15px;
              padding-right: 15px;
            }
          }
        `}
      </style>
    </div>
  );
};

export default Login;