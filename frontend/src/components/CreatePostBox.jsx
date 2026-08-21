import React, { useState } from 'react';
import { Send, AlertCircle } from 'lucide-react';
import { createPost } from '../services/api';

export default function CreatePostBox({ currentUser, onPostCreated }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!title.trim() || !content.trim()) {
      setError('Please provide both a title and content for your post.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        userId: currentUser.id,
        username: currentUser.username,
        userAvatar: currentUser.avatarUrl,
        title: title.trim(),
        content: content.trim(),
        imageUrl: null,
        tag: 'general',
      };
      const res = await createPost(payload);
      onPostCreated(res.data);
      setTitle('');
      setContent('');
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to publish post.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card create-post-box">
      <div className="create-post-header">
        <img
          src={
            currentUser?.avatarUrl ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser?.username || 'user'}`
          }
          alt="Avatar"
          className="avatar-img"
        />
        <span className="create-post-title">Create a Post</span>
      </div>

      {error && (
        <div className="alert-box error" style={{ marginBottom: '0.85rem' }}>
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group" style={{ marginBottom: '0.65rem' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Post Title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="form-group" style={{ marginBottom: '0.65rem' }}>
          <textarea
            className="form-control"
            rows={3}
            placeholder="Write your post here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
        </div>

        <div className="create-post-actions" style={{ justifyContent: 'flex-end' }}>
          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={loading || !title.trim() || !content.trim()}
          >
            <Send size={15} />
            <span>{loading ? 'Posting...' : 'Post'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
