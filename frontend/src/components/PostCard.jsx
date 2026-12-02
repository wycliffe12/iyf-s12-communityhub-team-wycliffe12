import { Link } from 'react-router-dom';

function PostCard({ id, title, content, author, date }) {
  return (
    <article className="post-card">
      <h3>
        <Link to={`/posts/${id}`}>{title}</Link>
      </h3>
      <p>{content}</p>

      <div className="post-meta">
        <span>By {author}</span>
        <span>{date}</span>
      </div>
    </article>
  );
}

export default PostCard;