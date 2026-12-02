import { useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import useFetch from '../hooks/useFetch';
import CreatePost from '../components/createPost';
import PostList from '../components/postList';
import styles from './posts.module.css';

function Posts() {
  const [posts, setPosts] = useLocalStorage('community-posts', []);
  const [searchTerm, setSearchTerm] = useState('');

  const {
    data: onlinePosts,
    loading,
    error,
  } = useFetch('https://jsonplaceholder.typicode.com/posts');

  const handleAddPost = (newPost) => {
    setPosts((previousPosts) => [newPost, ...previousPosts]);
  };

  const allPosts = [
    ...posts,
    ...(onlinePosts || []).map((post) => ({
      ...post,
      content: post.body,
      author: `User ${post.userId}`,
      date: 'Online post',
    })),
  ];

  const filteredPosts = allPosts.filter((post) =>
    post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className={styles.container}>
      <CreatePost onAddPost={handleAddPost} />

      <input
        className={styles.searchInput}
        type="text"
        placeholder="Search posts..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      {loading && <p>Loading posts...</p>}
      {error && <p role="alert">Could not load online posts: {error}</p>}

      <PostList posts={filteredPosts} />
    </main>
  );
}

export default Posts;