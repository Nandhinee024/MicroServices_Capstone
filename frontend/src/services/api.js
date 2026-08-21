import axios from 'axios';

const GATEWAY_BASE_URL = 'http://localhost:8080';

const client = axios.create({
  baseURL: GATEWAY_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// User Service APIs
export const fetchUsers = () => client.get('/api/users');
export const fetchUserById = (id) => client.get(`/api/users/${id}`);
export const fetchUserByUsername = (username) => client.get(`/api/users/username/${username}`);
export const createUser = (userData) => client.post('/api/users', userData);

// Post Service APIs
export const fetchPosts = () => client.get('/api/posts');
export const fetchPostById = (id) => client.get(`/api/posts/${id}`);
export const fetchPostsByUserId = (userId) => client.get(`/api/posts/user/${userId}`);
export const createPost = (postData) => client.post('/api/posts', postData);
export const deletePost = (id) => client.delete(`/api/posts/${id}`);

// Comment Service APIs
export const fetchComments = (postId) => client.get(`/api/comments/post/${postId}`);
export const fetchCommentCount = (postId) => client.get(`/api/comments/count/${postId}`);
export const createComment = (commentData) => client.post('/api/comments', commentData);
export const deleteComment = (id) => client.delete(`/api/comments/${id}`);

// Like Service APIs
export const toggleLike = (likeData) => client.post('/api/likes/toggle', likeData);
export const fetchLikeStatus = (postId, userId) => 
  client.get(`/api/likes/post/${postId}`, { params: { userId } });
export const fetchLikeCount = (postId) => client.get(`/api/likes/post/${postId}/count`);

// Notification Service APIs
export const fetchNotifications = (userId) => client.get(`/api/notifications/user/${userId}`);
export const fetchUnreadNotificationCount = (userId) => 
  client.get(`/api/notifications/user/${userId}/unread-count`);
export const markNotificationRead = (id) => client.put(`/api/notifications/${id}/read`);
export const markAllNotificationsRead = (userId) => 
  client.put(`/api/notifications/user/${userId}/read-all`);

// Service Health Checks
export const checkServiceHealth = async (endpoint) => {
  try {
    const res = await axios.get(`${GATEWAY_BASE_URL}${endpoint}`, { timeout: 2500 });
    return res.status === 200;
  } catch (err) {
    return false;
  }
};

export default client;
