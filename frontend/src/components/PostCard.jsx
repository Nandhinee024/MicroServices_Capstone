import React, { useState, useEffect } from 'react';
import { Heart, MessageSquare, Trash2, Share2 } from 'lucide-react';
import { toggleLike, fetchLikeStatus, fetchCommentCount, deletePost } from '../services/api';
import CommentSection from './CommentSection';

export default function PostCard({ post, currentUser, onPostDeleted }) {
  const [likesCount, setLikesCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [commentsCount, setCommentsCount] = useState(0);
  const [showComments, setShowComments] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);

  useEffect(() => {
    // Load like status
    const loadStatus = async () => {
      try {
        const res = await fetchLikeStatus(post.id, currentUser?.id);
        setLikesCount(res.data.likeCount);
        setIsLiked(res.data.likedByCurrentUser);
      } catch (err) {
        console.error('Error fetching like status:', err);
      }
    };

    // Load comment count
    const loadCommentsCount = async () => {
      try {
        const res = await fetchCommentCount(post.id);
        setCommentsCount(res.data.count);
      } catch (err) {
        console.error('Error fetching comment count:', err);
      }
    };

    loadStatus();
    loadCommentsCount();
  }, [post.id, currentUser?.id]);

  const handleLikeToggle = async () => {
    if (!currentUser || likeLoading) return;

    setLikeLoading(true);
    // Optimistic UI update
    const nextLiked = !isLiked;
    setIsLiked(nextLiked);
    setLikesCount((prev) => (nextLiked ? prev + 1 : Math.max(0, prev - 1)));

    try {
      const payload = {
        postId: post.id,
        postAuthorId: post.userId,
        userId: currentUser.id,
        username: currentUser.username,
        userAvatar: currentUser.avatarUrl,
      };
      const res = await toggleLike(payload);
      setLikesCount(res.data.likeCount);
      setIsLiked(res.data.likedByCurrentUser);
    } catch (err) {
      console.error('Error toggling like:', err);
      // Revert on error
      setIsLiked(!nextLiked);
      setLikesCount((prev) => (!nextLiked ? prev + 1 : Math.max(0, prev - 1)));
    } finally {
      setLikeLoading(false);
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await deletePost(post.id);
      if (onPostDeleted) onPostDeleted(post.id);
    } catch (err) {
      console.error('Error deleting post:', err);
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
    <div className="glass-card post-card">
      <div className="post-header">
        <div className="author-info">
          <img
            src={post.userAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.username}`}
            alt={post.username}
            className="author-avatar"
          />
          <div className="author-meta">
            <h4>{post.username}</h4>
            <span>{formatDate(post.createdAt)}</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          {post.tag && <span className="tag-pill">#{post.tag}</span>}
          {currentUser?.id === post.userId && (
            <button
              onClick={handleDeletePost}
              className="icon-btn"
              style={{ width: 28, height: 28 }}
              title="Delete Post"
            >
              <Trash2 size={13} color="#ef4444" />
            </button>
          )}
        </div>
      </div>

      <h3 className="post-title">{post.title}</h3>
      <p className="post-content">{post.content}</p>

      {post.imageUrl && (
        <div className="post-image-container">
          <img src={post.imageUrl} alt={post.title} className="post-image" />
        </div>
      )}

      <div className="post-footer">
        <button
          className={`action-btn ${isLiked ? 'liked' : ''}`}
          onClick={handleLikeToggle}
          title={isLiked ? 'Unlike' : 'Like'}
        >
          <Heart
            size={18}
            fill={isLiked ? 'currentColor' : 'none'}
            style={{ transition: 'transform 0.15s ease' }}
          />
          <span>{likesCount} Likes</span>
        </button>

        <button
          className="action-btn"
          onClick={() => setShowComments(!showComments)}
        >
          <MessageSquare size={18} />
          <span>{commentsCount} Comments</span>
        </button>
      </div>

      {showComments && (
        <CommentSection
          postId={post.id}
          postAuthorId={post.userId}
          currentUser={currentUser}
          onCommentAdded={() => setCommentsCount((prev) => prev + 1)}
        />
      )}
    </div>
  );
}
