import { useState, useCallback } from 'react';
import { postService } from '../services/postService';

export const usePosts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false
  });

  const fetchPosts = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      
      const data = await postService.getPosts(page);
      
      setPosts(page === 1 ? data.data : prev => [...prev, ...data.data]);
      
      setPagination({
        currentPage: page,
        totalPages: data.meta.last_page,
        hasNextPage: page < data.meta.last_page,
        hasPrevPage: page > 1
      });
      
    } catch (err) {
      setError('Failed to load posts. Please try again.');
      console.error('Error fetching posts:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createPost = async (postData) => {
    try {
      const data = await postService.createPost(postData);
      return data.data;
    } catch (error) {
      console.error('Error creating post:', error);
      throw error;
    }
  };

  const deletePost = async (postId) => {
    try {
      await postService.deletePost(postId);
      setPosts(prev => prev.filter(post => post.id !== postId));
    } catch (error) {
      console.error('Error deleting post:', error);
      throw error;
    }
  };

  const sharePost = async (shareData) => {
    try {
      const data = await postService.sharePost(shareData);
      return data.data;
    } catch (error) {
      console.error('Error sharing post:', error);
      throw error;
    }
  };
  // In your usePosts hook, add this function:
const updatePost = async (postId, postData) => {
  try {
    const token = localStorage.getItem('token');
    
    if (!token) {
      throw new Error('No authentication token found');
    }
    
    const formData = new FormData();
    formData.append('body', postData.body);
    formData.append('privacy', postData.privacy);
    formData.append('_method', 'PUT'); // For Laravel
    
    if (postData.image) {
      formData.append('image', postData.image);
    }
    
    const response = await fetch(`https://tarmeezacademy.com/api/v1/posts/${postId}`, {
      method: 'POST', // Use POST with _method=PUT for Laravel
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    
    if (response.status === 401) {
      logout();
      throw new Error('Unauthorized');
    }
    
    if (!response.ok) {
      throw new Error('Failed to update post');
    }
    
    const data = await response.json();
    return data.data;
    
  } catch (error) {
    console.error('Error updating post:', error);
    throw error;
  }
};

  return {
    posts,
    loading,
    error,
    pagination,
    fetchPosts,
    createPost,
    deletePost,
    sharePost,
    setPosts
  };
};