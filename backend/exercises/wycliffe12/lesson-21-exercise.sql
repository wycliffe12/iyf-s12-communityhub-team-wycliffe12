
-- LESSON 21 — CLASSWORK EXERCISE (SQL)
-- Task 21.5

-- PART 0: Housekeeping
DROP TABLE IF EXISTS posts;
DROP TABLE IF EXISTS users;

-- PART 1: Create posts table
CREATE TABLE posts (
    id INTEGER PRIMARY KEY,
    author TEXT NOT NULL,
    title TEXT NOT NULL,
    likes INTEGER DEFAULT 0
);

-- Insert three posts (amina has two posts)
INSERT INTO posts (author, title, likes) VALUES
('amina', 'Hello SQL', 3),
('brian', 'Learning databases', 5),
('amina', 'My second post', 8);

-- Display all posts
SELECT * FROM posts;

-- PART 2: Try to break the table
-- TODO 2.1:
-- Run this separately to see the NOT NULL error:
-- INSERT INTO posts (author, likes) VALUES ('mallory', 5);

-- Answer: NOT NULL constraint failed: posts.title

-- TODO 2.2:
-- Insert a post without likes
INSERT INTO posts (author, title) VALUES
('brian', 'Default likes test');

-- Check the result
SELECT * FROM posts
WHERE title = 'Default likes test';

-- Answer: likes is 0 because of DEFAULT 0.

-- TODO 2.3:
-- NOT NULL in the database stops a bad insert from any program.
-- Mongoose validation only protects operations that use Mongoose.
-- CommunityHub is relying on Mongoose for application-level validation.

-- PART 3: Queries

-- 3.1 All posts, most-liked first
SELECT * FROM posts
ORDER BY likes DESC;

-- 3.2 Posts by one author
SELECT * FROM posts
WHERE author = 'amina';

-- 3.3 Count posts per author
SELECT author, COUNT(*) AS total_posts
FROM posts
GROUP BY author;

-- PART 4: Second table and JOIN

-- 4.1 Create users table
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL
);

-- Insert two users
INSERT INTO users (username, email) VALUES
('amina', 'amina@example.com'),
('brian', 'brian@example.com');

-- 4.2 Add user_id to posts
ALTER TABLE posts
ADD COLUMN user_id INTEGER REFERENCES users(id);

-- Link existing posts to their users
UPDATE posts
SET user_id = (
    SELECT users.id
    FROM users
    WHERE users.username = posts.author
);

-- 4.3 JOIN posts and users
SELECT posts.title, users.email
FROM posts
JOIN users ON posts.user_id = users.id;

-- PART 5: ORM questions

-- 5.1 Four jobs an ORM/ODM does:
-- 1. Schema
-- 2. Validation
-- 3. Casting and defaults
-- 4. Mapping

-- 5.2 SQL vs NoSQL:
-- I would choose SQL when working with structured data that requires
-- relationships, constraints and JOIN operations. This exercise shows
-- how SQL uses NOT NULL, DEFAULT and JOIN to maintain data integrity
-- and retrieve related information.
