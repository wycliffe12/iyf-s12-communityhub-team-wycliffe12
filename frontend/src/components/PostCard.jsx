import { useState } from 'react';
import { Link } from 'react-router-dom';

function PostCard({
  id,
  title,
  content,
  author,
  date,
  isLocal,
  onDeletePost,
  onEditPost,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(title);
  const [editedContent, setEditedContent] = useState(content);

  const handleSave = () => {
    if (!editedTitle.trim() || !editedContent.trim()) {
      alert('Title and content cannot be empty.');
      return;
    }

    onEditPost({
      id,
      title: editedTitle,
      content: editedContent,
      author,
      date,
    });

    setIsEditing(false);
  };

  return (
    <article className="post-card">
      {isEditing ? (
        <>
          <input
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            placeholder="Post title"
          />

          <textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            placeholder="Post content"
          />

          <button onClick={handleSave}>Save</button>
          <button onClick={() => setIsEditing(false)}>Cancel</button>
        </>
      ) : (
        <>
          <h3>
            <Link to={`/posts/${id}`}>{title}</Link>
          </h3>

          <p>{content}</p>

          <div className="post-meta">
            <span>By {author}</span>
            <span>{date}</span>
          </div>

          {isLocal && (
            <div className="post-actions">
              <button onClick={() => setIsEditing(true)}>Edit</button>
              <button onClick={() => onDeletePost(id)}>Delete</button>
            </div>
          )}
        </>
      )}
    </article>
  );
}

export default PostCard;