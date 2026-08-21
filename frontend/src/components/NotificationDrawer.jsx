import React, { useState } from 'react';
import { X, CheckCheck, Bell, Heart, MessageSquare, RefreshCw } from 'lucide-react';
import { markNotificationRead, markAllNotificationsRead } from '../services/api';

export default function NotificationDrawer({
  isOpen,
  onClose,
  currentUser,
  notifications,
  onRefresh,
}) {
  const [refreshing, setRefreshing] = useState(false);

  if (!isOpen) return null;

  const handleManualRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setTimeout(() => setRefreshing(false), 400);
    }
  };

  const handleMarkOneRead = async (id) => {
    try {
      await markNotificationRead(id);
      onRefresh();
    } catch (err) {
      console.error('Error marking notification read:', err);
    }
  };

  const handleMarkAllRead = async () => {
    if (!currentUser) return;
    try {
      await markAllNotificationsRead(currentUser.id);
      onRefresh();
    } catch (err) {
      console.error('Error marking all notifications read:', err);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Just now';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Recent';
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Bell size={20} color="#818cf8" />
            <h2 style={{ fontSize: '1.2rem', fontFamily: 'var(--font-heading)' }}>
              Notifications
            </h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <button
              className="icon-btn"
              onClick={handleManualRefresh}
              title="Refresh Notifications"
              style={{ width: 32, height: 32 }}
            >
              <RefreshCw size={14} className={refreshing ? 'spin-icon' : ''} />
            </button>
            <button className="icon-btn" onClick={onClose} style={{ width: 32, height: 32 }}>
              <X size={16} />
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0.85rem 0' }}>
          <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>
            {currentUser ? `@${currentUser.username}'s Alerts` : 'Select user to view'}
          </span>
          {currentUser && notifications.some((n) => !n.read) && (
            <button
              onClick={handleMarkAllRead}
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
            >
              <CheckCheck size={14} />
              <span>Mark all read</span>
            </button>
          )}
        </div>

        <div className="notification-list">
          {notifications.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#6b7280', marginTop: '3rem', fontSize: '0.9rem' }}>
              <Bell size={36} style={{ margin: '0 auto 0.75rem', opacity: 0.3 }} />
              <p>No notifications yet.</p>
              <p style={{ fontSize: '0.78rem', marginTop: '0.4rem' }}>
                When other users like or comment on your posts via Kafka & Microservices, you will see alerts here.
              </p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`notification-item ${!n.read ? 'unread' : ''}`}
                onClick={() => !n.read && handleMarkOneRead(n.id)}
                style={{ cursor: !n.read ? 'pointer' : 'default' }}
              >
                <img
                  src={n.actorAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${n.actorUsername}`}
                  alt={n.actorUsername}
                  className="notification-avatar"
                />
                <div className="notification-content">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.2rem' }}>
                    {n.type === 'LIKE' ? (
                      <Heart size={14} color="#ec4899" fill="#ec4899" />
                    ) : (
                      <MessageSquare size={14} color="#a855f7" />
                    )}
                    <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>@{n.actorUsername}</span>
                  </div>
                  <div className="notification-msg">{n.message}</div>
                  <div className="notification-time">{formatDate(n.createdAt)}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
