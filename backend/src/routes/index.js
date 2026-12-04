const express = require('express');
const postsRoutes = require('./posts');

const router = express.Router();

router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CommunityHub API is running',
  });
});

router.use('/posts', postsRoutes);

module.exports = router;
