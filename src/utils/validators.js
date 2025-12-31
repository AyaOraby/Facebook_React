export const validateFile = (file, maxSizeMB = 5) => {
  if (!file) return { valid: false, error: 'No file selected' };
  
  if (file.size > maxSizeMB * 1024 * 1024) {
    return { valid: false, error: `Image size should be less than ${maxSizeMB}MB` };
  }
  
  if (!file.type.match('image.*')) {
    return { valid: false, error: 'Please select an image file' };
  }
  
  return { valid: true, error: null };
};

export const validatePostContent = (content) => {
  if (!content || !content.trim()) {
    return { valid: false, error: 'Please write something to post.' };
  }
  
  return { valid: true, error: null };
};