import React from 'react';
import { Bell, LogOut } from 'lucide-react';

export default function Navbar({
  currentUser,
  onOpenNotifications,
  onLogout,
  unreadCount,
}) {
  return (
    <header className="navbar">
      <div className="navbar-content">
        {/* Brand */}
        <div className="brand-logo">
          <span>Social App</span>
        </div>

        {/* User Info & Actions */}
        <div className="nav-actions">
          {currentUser && (
            <>
              {/* User Profile Badge */}
              <div className="user-badge">
                <img
                  src={
                    currentUser.avatarUrl ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser.username}`
                  }
                  alt={currentUser.username}
                  className="avatar-img"
                />
                <span className="user-badge-name">@{currentUser.username}</span>
              </div>

              {/* Notification Button with Badge */}
              <button
                className="icon-btn"
                title="Notifications"
                onClick={onOpenNotifications}
              >
                <Bell size={18} />
                {unreadCount > 0 && <span className="badge-count">{unreadCount}</span>}
              </button>

              {/* Simple Logout Button */}
              <button
                className="btn btn-secondary btn-sm logout-btn"
                onClick={onLogout}
                title="Log Out"
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
