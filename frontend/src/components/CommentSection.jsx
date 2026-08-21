import React, { useState, useEffect } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { fetchComments, createComment, deleteComment } from '../services/api';

export default function CommentSection({ postId, postAuthorId, currentUser, onCommentAdded }) {
  const [comments, setComments] = useState([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadComments = async () => {
    setLoading(true);
    try {
      const res = await fetchComments(postId);
      setComments(res.data);
    } catch (err) {
      console.error('Error fetching comments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComments();
  }, [postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newCommentText.trim() || !currentUser) return;

    setSubmitting(true);
    try {
      const payload = {
        postId: postId,
        postAuthorId: postAuthorId,
        userId: currentUser.id,
        username: currentUser.username,
        userAvatar: currentUser.avatarUrl,
        content: newCommentText.trim(),
      };
      const res = await createComment(payload);
      setComments((prev) => [...prev, res.data]);
      setNewCommentText('');
      if (onCommentAdded) onCommentAdded();
    } catch (err) {
      console.error('Error submitting comment:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteComment(id);
      setComments((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error('Error deleting comment:', err);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Just now';
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Recent';
    }
  };

  return (
    <div className="comment-section">
      {loading ? (
        <div style={{ color: '#9ca3af', fontSize: '0.85rem', textAlign: 'center', padding: '0.5rem' }}>
          Loading comments...
        </div>
      ) : comments.length === 0 ? (
        <div style={{ color: '#6b7280', fontSize: '0.85rem', textAlign: 'center', padding: '0.5rem 0 1rem' }}>
          No comments yet. Start the conversation!
        </div>
      ) : (
        <div className="comment-list">
          {comments.map((comment) => (
            <div key={comment.id} className="comment-item">
              <img
                src={comment.userAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.username}`}
                alt={comment.username}
                className="comment-avatar"
              />
              <div className="comment-body">
                <div className="comment-header">
                  <span className="comment-author">@{comment.username}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="comment-time">{formatDate(comment.createdAt)}</span>
                    {currentUser?.id === comment.userId && (
                      <button
                        onClick={() => handleDelete(comment.id)}
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', opacity: 0.7 }}
                        title="Delete Comment"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
                <div className="comment-text">{comment.content}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {currentUser ? (
        <form onSubmit={handleSubmit} className="comment-input-row">
          <input
            type="text"
            className="form-control"
            placeholder="Write a constructive comment..."
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            disabled={submitting}
          />
          <button type="submit" className="btn btn-primary btn-sm" disabled={submitting || !newCommentText.trim()}>
            <Send size={14} />
          </button>
        </form>
      ) : (
        <div style={{ fontSize: '0.8rem', color: '#9ca3af', textAlign: 'center' }}>
          Please select an active user from the top navigation to comment.
        </div>
      )}
    </div>
  );
}
