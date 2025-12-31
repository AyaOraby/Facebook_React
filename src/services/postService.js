import api from './api';

export const postService = {
  // Fetch posts
  getPosts: async (page = 1, limit = 10) => {
    const response = await api.get(`/posts?limit=${limit}&page=${page}`);
    return response.data;
  },

  // Get user posts
  getUserPosts: async (userId) => {
    const response = await api.get(`/users/${userId}/posts`);
    return response.data;
  },

  // Create post
  createPost: async (postData) => {
    const formData = new FormData();
    formData.append('body', postData.body);
    formData.append('privacy', postData.privacy || 'public');
    
    if (postData.image) {
      formData.append('image', postData.image);
    }
    
    const response = await api.post('/posts', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  // Delete post
  deletePost: async (postId) => {
    const response = await api.delete(`/posts/${postId}`);
    return response.data;
  },

  // Share post
  sharePost: async (shareData) => {
    const formData = new FormData();
    formData.append('body', shareData.body);
    formData.append('privacy', 'public');
    
    const response = await api.post('/posts', formData);
    return response.data;
  }
};