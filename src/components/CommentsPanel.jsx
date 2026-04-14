import { useState } from 'react';
import { useComments, useAddComment } from '../api/queries';

export function CommentsPanel({ diagramId }) {
  const { data: comments, isLoading } = useComments(diagramId);
  const addComment = useAddComment(diagramId);
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    addComment.mutate(text.trim(), {
      onSuccess: () => setText(''),
    });
  };

  return (
    <div className="comments-section">
      <h3>Comments</h3>
      {isLoading ? (
        <div className="loading">Loading…</div>
      ) : comments?.length === 0 ? (
        <div className="empty">No comments yet</div>
      ) : (
        comments?.map((c) => (
          <div key={c.id} className="comment">
            <span className="author">{c.author}</span>
            <span className="time">
              {new Date(c.createdAt).toLocaleString()}
            </span>
            <div className="text">{c.text}</div>
          </div>
        ))
      )}
      <form className="comment-form" onSubmit={handleSubmit}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment…"
        />
        <button type="submit" className="primary" disabled={addComment.isPending}>
          {addComment.isPending ? '…' : 'Send'}
        </button>
      </form>
    </div>
  );
}
