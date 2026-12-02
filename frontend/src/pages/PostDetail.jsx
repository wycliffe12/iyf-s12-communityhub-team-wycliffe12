import { useParams, Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import useFetch from '../hooks/useFetch.js';
import useLocalStorage from '../hooks/useLocalStorage.jsx';

function PostDetail() {
  const { id } = useParams();

  const [localPosts] = useLocalStorage('community-posts', []);

  const localPost = localPosts.find(
    (post) => String(post.id) === String(id)
  );

  const {
    data: onlinePost,
    loading,
    error,
  } = useFetch(
    localPost
      ? null
      : `https://jsonplaceholder.typicode.com/posts/${id}`
  );

  const post = localPost || onlinePost;

  return (
    <>
      <Header />

      <main className="main-content">
        <Link to="/posts">← Back to Posts</Link>

        <h1>Post Details</h1>

        {!localPost && loading && <p>Loading post...</p>}

        {!localPost && error && (
          <p role="alert">Error: {error}</p>
        )}

        {post && (
          <article className="post-card">
            <h2>{post.title}</h2>
            <p>{post.content || post.body}</p>

            {localPost ? (
              <>
                <p>Author: {post.author}</p>
                <p>Date: {post.date}</p>
              </>
            ) : (
              <>
                <p>Post ID: {post.id}</p>
                <p>Author ID: {post.userId}</p>
              </>
            )}
          </article>
        )}

        {!loading && !error && !post && (
          <p>Post not found.</p>
        )}
      </main>

      <Footer />
    </>
  );
}

export default PostDetail;