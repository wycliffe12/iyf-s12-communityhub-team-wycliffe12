const posts = [
  {
    id: 1,
    title: 'Welcome to CommunityHub',
    content: 'This is our first community post.',
    author: 'Wycliffe',
    createdAt: new Date().toISOString(),
  },
];

let nextPostId = 2;

module.exports = {
  posts,
  getNextPostId: () => nextPostId++,
};
