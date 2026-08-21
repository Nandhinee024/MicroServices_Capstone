import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import AuthView from './components/AuthView';
import CreatePostBox from './components/CreatePostBox';
import PostCard from './components/PostCard';
import NotificationDrawer from './components/NotificationDrawer';
import {
  fetchPosts,
  fetchNotifications,
  fetchUnreadNotificationCount,
} from './services/api';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function App() {
  // Auth state with localStorage persistence
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('social_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [posts, setPosts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const [loadingPosts, setLoadingPosts] = useState(false);
  const [networkError, setNetworkError] = useState(null);

  // Load Feed Posts
  const loadPosts = async () => {
    setLoadingPosts(true);
    try {
      const res = await fetchPosts();
      setPosts(res.data || []);
      setNetworkError(null);
    } catch (err) {
      console.warn('Could not fetch posts:', err.message);
      setNetworkError('Could not connect to API Gateway (port 8080). Please ensure backend services are running.');
    } finally {
      setLoadingPosts(false);
    }
  };

  // Load Notifications for Logged In User
  const loadNotifications = async (userId) => {
    if (!userId) return;
    try {
      const [notifsRes, unreadRes] = await Promise.all([
        fetchNotifications(userId),
        fetchUnreadNotificationCount(userId),
      ]);
      setNotifications(notifsRes.data || []);
      setUnreadCount(unreadRes.data?.count || 0);
    } catch (err) {
      console.warn('Could not fetch notifications:', err.message);
    }
  };

  // Auth Handlers
  const handleLogin = (user) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('social_user', JSON.stringify(user));
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('social_user');
    } catch (e) {
      console.error(e);
    }
  };

  // Post Handlers
  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  const handlePostDeleted = (postId) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  // Initial Load when User is logged in
  useEffect(() => {
    if (currentUser) {
      loadPosts();
      loadNotifications(currentUser.id);

      // Periodic check for new notifications every 5 seconds
      const timer = setInterval(() => {
        if (currentUser?.id) {
          loadNotifications(currentUser.id);
        }
      }, 5000);

      return () => clearInterval(timer);
    }
  }, [currentUser]);

  const handleOpenNotifications = () => {
    if (currentUser?.id) {
      loadNotifications(currentUser.id);
    }
    setIsNotificationsOpen(true);
  };

  // If not logged in -> Show Simple Login & Register Screen
  if (!currentUser) {
    return <AuthView onLogin={handleLogin} />;
  }

  // If logged in -> Show Main Simple Post Feed & Notifications
  return (
    <div className="app-root">
      <Navbar
        currentUser={currentUser}
        unreadCount={unreadCount}
        onOpenNotifications={handleOpenNotifications}
        onLogout={handleLogout}
      />

      <main className="main-content-container">
        {networkError && (
          <div className="alert-box error" style={{ marginBottom: '1.25rem' }}>
            <AlertCircle size={18} />
            <span style={{ flex: 1 }}>{networkError}</span>
            <button className="btn btn-secondary btn-sm" onClick={loadPosts}>
              <RefreshCw size={13} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Inline Post Creator */}
        <CreatePostBox
          currentUser={currentUser}
          onPostCreated={handlePostCreated}
        />

        {/* Posts Feed */}
        <div className="posts-feed">
          {loadingPosts ? (
            <div className="loading-state">
              <p>Loading posts...</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="card empty-feed">
              <h3>No Posts Yet</h3>
              <p>Create the first post above to get the discussion started!</p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                currentUser={currentUser}
                onPostDeleted={handlePostDeleted}
              />
            ))
          )}
        </div>
      </main>

      {/* Notifications Drawer */}
      <NotificationDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        currentUser={currentUser}
        notifications={notifications}
        onRefresh={() => currentUser && loadNotifications(currentUser.id)}
      />
    </div>
  );
}
