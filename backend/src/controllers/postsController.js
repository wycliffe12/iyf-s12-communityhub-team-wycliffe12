const { posts, getNextPostId } = require('../data/store');

// GET /api/posts
const getAllPosts = (req, res) => {
  res.status(200).json({
    success: true,
    count: posts.length,
    data: posts,
  });
};

// GET /api/posts/:id
const getPostById = (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find((item) => item.id === id);

  if (!post) {
    return res.status(404).json({
      success: false,
      message: 'Post not found',
   });
  }

  res.status(200).json({
    success: true,
    data: post,
  });
};

// POST /api/posts
const createPost = (req, res) => {
  const { title, content, author } = req.body;

  if (
    typeof title !== 'string' ||
    !title.trim() ||
    typeof content !== 'string' ||
    !content.trim() ||
    typeof author !== 'string' ||
    !author.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: 'Title, content and author are required',
    });
  }

  const newPost = {
    id: getNextPostId(),
    title: title.trim(),
    content: content.trim(),
    author: author.trim(),
    createdAt: new Date().toISOString(),
  };

  posts.push(newPost);

res.status(201).json({
    success: true,
    message: 'Post created successfully',
    data: newPost,
  });
};

// PUT /api/posts/:id
const updatePost = (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find((item) => item.id === id);

  if (!post) {
    return res.status(404).json({
      success: false,
      message: 'Post not found',
    });
  }

  const { title, content, author } = req.body;

  if (
    typeof title !== 'string' ||
    !title.trim() ||
    typeof content !== 'string' ||
    !content.trim() ||
    typeof author !== 'string' ||
    !author.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: 'Title, content and author are required',
    });
  }

  post.title = title.trim();
  post.content = content.trim();
  post.author = author.trim();
  post.updatedAt = new Date().toISOString();

  res.status(200).json({
    success: true,
    message: 'Post updated successfully',
    data: post,
  });
};

// DELETE /api/posts/:id
const deletePost = (req, res) => {
  const id = Number(req.params.id);
  const postIndex = posts.findIndex((item) => item.id === id);

  if (postIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Post not found',
    });
  }

  const deletedPost = posts.splice(postIndex, 1)[0];

  res.status(200).json({
    success: true,
    message: 'Post deleted successfully',
    data: deletedPost,
  });
};

module.exports = {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
};
