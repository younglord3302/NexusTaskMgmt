import React, { useState, useEffect, useRef } from 'react';
import { taskAPI } from '../services/api';
import './TaskComments.css';

function TaskComments({ task, onUpdate }) {
  const [comments, setComments] = useState(task?.comments || []);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    setComments(task?.comments || []);
  }, [task]);

  const addComment = async () => {
    if (!newComment.trim()) return;
    const text = newComment.trim();
    setNewComment('');
    const tempId = 'temp_' + Date.now();
    const tempComment = { _id: tempId, text, author: 'User', createdAt: new Date().toISOString() };

    setComments(prev => [...prev, tempComment]);
    setLoading(true);

    try {
      const res = await taskAPI.addComment(task._id, text);
      if (res.data) {
        const updatedTask = { ...task, comments: res.data.comments || [...comments, { ...tempComment, _id: res.data._id || tempId }] };
        onUpdate(updatedTask);
      }
    } catch (err) {
      // Keep the temp comment
    } finally {
      setLoading(false);
      setTimeout(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }), 50);
    }
  };

  const deleteComment = async (commentId) => {
    setComments(prev => prev.filter(c => c._id !== commentId));
    try {
      const res = await taskAPI.deleteComment(task._id, commentId);
      if (res.data) {
        onUpdate({ ...task, comments: res.data.comments || comments.filter(c => c._id !== commentId) });
      }
    } catch (err) {
      // Already removed locally
    }
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = (now - d) / 1000;
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="task-comments">
      <div className="comments-header">
        <span className="comments-title">💬 Comments ({comments.length})</span>
      </div>

      <div className="comments-list" ref={listRef}>
        {comments.length === 0 && (
          <div className="comments-empty">
            <span className="comments-empty-icon">💬</span>
            <span className="comments-empty-text">No comments yet. Start the conversation!</span>
          </div>
        )}
        {comments.map(comment => (
          <div key={comment._id || comment.tempId} className="comment-item">
            <div className="comment-avatar">👤</div>
            <div className="comment-body">
              <div className="comment-meta">
                <span className="comment-author">{comment.author || 'User'}</span>
                <span className="comment-time">{formatTime(comment.createdAt)}</span>
              </div>
              <p className="comment-text">{comment.text}</p>
            </div>
            <button
              className="comment-delete"
              onClick={() => deleteComment(comment._id)}
              title="Delete comment"
            >×</button>
          </div>
        ))}
      </div>

      <div className="comment-input-wrapper">
        <input
          type="text"
          className="comment-input"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addComment()}
          placeholder="Write a comment..."
          maxLength={500}
        />
        <button
          className="comment-send"
          onClick={addComment}
          disabled={!newComment.trim() || loading}
        >
          {loading ? '⏳' : '➤'}
        </button>
      </div>
    </div>
  );
}

export default TaskComments;
