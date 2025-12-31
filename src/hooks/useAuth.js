import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../services/userService';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = () => {
      const currentUser = userService.getCurrentUser();
      const token = localStorage.getItem('token');
      
      if (!currentUser || !token) {
        navigate('/', { replace: true });
      } else {
        setUser(currentUser);
      }
      setLoading(false);
    };

    checkAuth();
  }, [navigate]);

  const logout = () => {
    userService.logout();
  };

  const updateUser = (updatedData) => {
    const updatedUser = userService.updateLocalUser(updatedData);
    setUser(updatedUser);
  };

  return { user, loading, logout, updateUser };
};