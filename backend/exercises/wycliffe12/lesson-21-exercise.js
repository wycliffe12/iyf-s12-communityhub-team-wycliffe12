// ============================================
// LESSON 21 — CLASSWORK EXERCISE
// Raw driver  ->  build your own mini-ODM  ->  real Mongoose
// Week 11 · Run with:  node lesson-21-exercise.js
//
// THE QUESTION THIS EXERCISE ANSWERS:
//   "Mongoose is just extra typing. Why not talk to the database directly?"
//
// You are GIVEN a raw, driver-style store (Part A) that accepts absolutely
// anything. You will BUILD the missing safety net yourself (Part B) — that
// net IS what an ODM/ORM is — and then throw yours away for the real one (Part C).
//
// SETUP
//   npm install mongoose        (Part C only)
//   Parts A and B need NO database and NO install. Just run the file.
//   Part C validates offline too. Set MONGODB_URI to also run the real save.
//
// TERMS (you will be asked this in an interview)
//   ORM = Object-RELATIONAL Mapper  → sits over SQL tables (Prisma, Sequelize)
//   ODM = Object-DOCUMENT   Mapper  → sits over documents  (Mongoose)
//   Same role: it stands between your JS objects and the database and
//   translates in both directions — and enforces the rules while it does.
//
// Answer key: lesson-21-solution.js  (try first, peek last).
// ============================================


// ============================================
// PART A — GIVEN. Read it, run it, then answer the question at the bottom.
// ============================================

// A 15-line stand-in for `db.collection('posts')`. It is deliberately dumb,
// and so is the real driver: IT STORES WHAT YOU HAND IT. No schema, no checks.
// (Real Mongo differs in one way noted at A4 — the id type. Same bug, worse.)
const rawPosts = {
  docs: [],
  insertOne(doc) {
    const _id = this.docs.length + 1;
    this.docs.push({ _id, ...doc });
    return { acknowledged: true, insertedId: _id };
  },
  find(query = {}) {
    const keys = Object.keys(query);
    return this.docs.filter((d) => keys.every((k) => d[k] === query[k]));
  },
  findOne(query = {}) {
    return this.find(query)[0] || null;
  },
};

// Four requests arriving at POST /api/posts. Only ONE of these is a valid post.
const requestsFromTheInternet = [
  { title: "Hello CommunityHub", content: "My first real post.", author: "amina", likes: 0 },
  { titel: "Typo in the field name", content: "Notice the missing 'l'.", author: "brian" },
  { title: "", content: "Empty title, and likes is a string.", author: "cyrus", likes: "3" },
  { title: "No content and no author at all" },
];

console.log("\n===== PART A — the raw driver =====");
for (const body of requestsFromTheInternet) {
  const result = rawPosts.insertOne(body); // <- the entire "validation" layer
  console.log(`  stored _id=${result.insertedId}  ->`, JSON.stringify(body));
}
console.log(`  documents now in the collection: ${rawPosts.docs.length}  (how many are valid? 1)`);

// A1 — the typo'd field. `titel` became a real field. `title` is undefined.
const typoPost = rawPosts.findOne({ author: "brian" });
console.log("\n  A1 typo'd field   ->  title:", typoPost.title, "| titel:", typoPost.titel);

// A2 — likes arrived as a STRING. Watch what "liking" this post does.
const stringLikes = rawPosts.findOne({ author: "cyrus" });
console.log("  A2 likes + 1      ->", stringLikes.likes + 1, `(expected 4, got "${stringLikes.likes + 1}")`);

// A3 — no defaults, no timestamps. Nobody wrote them, so nobody has them.
console.log("  A3 createdAt      ->", rawPosts.docs[0].createdAt, "| published ->", rawPosts.docs[0].published);

// A4 — ids. The URL gives you a STRING; the database stored something else.
console.log("  A4 findOne('1')   ->", rawPosts.findOne({ _id: "1" }), "  <- your GET /api/posts/1 route, 404ing forever");
console.log("     findOne( 1 )   ->", rawPosts.findOne({ _id: 1 }) ? "found" : "null");
// (Here it's string-vs-number. In real Mongo it's string-vs-ObjectId — identical bug,
//  and you must call `new ObjectId(id)` by hand at every call site. Mongoose casts it for you.)

// TODO A5 (discuss, write your answer as a comment here):
//   List every check that would have to be written BY HAND, in EVERY route that
//   writes a post, to stop all four of these problems. Count them.
//   Your answer:
// 1. Check that required fields (title, content and author) are present.
// 2. Check that title and content are not empty and meet length requirements.
// 3. Check and convert data types, especially likes from string to number.
// 4. Remove undeclared fields, apply defaults, add timestamps and convert IDs correctly.
// What happens when a teammate adds another route and forgets the list?
// The new route may bypass validation and store invalid data.
//   Now the real question: what happens when a teammate adds a fifth write route
//   next month and forgets your list?


// ============================================
// PART B — TODO: build the mini-ODM.
//
// You are about to write, by hand, the four jobs every ORM/ODM does:
//   1. SCHEMA     — declare what fields exist
//   2. VALIDATION — reject what breaks the rules
//   3. CASTING + DEFAULTS — "3" -> 3, and fill in what's missing
//   4. MAPPING    — timestamps, and dropping fields nobody declared
//
// Write it ONCE here; every route then gets it for free. That sentence is the
// entire argument for ORMs, and you're about to prove it to yourself.
// ============================================

// The schema: a plain object describing the rules. This is `new mongoose.Schema({...})`
// with the magic removed — it's just data.
const postSchemaDef = {
  title:     { type: "string",  required: true, minlength: 3, maxlength: 200, trim: true },
  content:   { type: "string",  required: true, minlength: 10 },
  author:    { type: "string",  required: true },
  likes:     { type: "number",  default: 0 },
  published: { type: "boolean", default: true },
};

function castValue(value, type) {
  if (value === undefined || value === null) return undefined;

  if (type === "string") return String(value);

  if (type === "number") {
    const number = Number(value);
    return Number.isNaN(number) ? undefined : number;
  }

  if (type === "boolean") return Boolean(value);

  return value;
}

function applyDefaults(doc, schema) {
  const result = { ...doc };

  for (const key in schema) {
    if (result[key] === undefined && schema[key].default !== undefined) {
      result[key] = schema[key].default;
    }
  }

  return result;
}

function validate(doc, schema) {
  const errors = [];

  for (const key in schema) {
    const rules = schema[key];
    const value = doc[key];

    if (rules.required && (value === undefined || value === null || value === "")) {
      errors.push(`${key} is required`);
      continue;
    }

    if (value === undefined || value === null) continue;

    if (rules.type === "string" && typeof value !== "string") {
      errors.push(`${key} must be a string`);
      continue;
    }

    if (rules.type === "number" && typeof value !== "number") {
      errors.push(`${key} must be a number`);
      continue;
    }

    if (rules.type === "boolean" && typeof value !== "boolean") {
      errors.push(`${key} must be a boolean`);
      continue;
    }

    if (rules.minlength && value.length < rules.minlength) {
      errors.push(`${key} must be at least ${rules.minlength} characters`);
    }

    if (rules.maxlength && value.length > rules.maxlength) {
      errors.push(`${key} must be at most ${rules.maxlength} characters`);
    }
  }

  return errors;
}

function defineModel(schema, collection) {
  return {
    create(body) {
      const cleanDoc = {};

      for (const key in schema) {
        if (body[key] !== undefined) {
          let value = body[key];

          if (schema[key].trim && typeof value === "string") {
            value = value.trim();
          }

          cleanDoc[key] = castValue(value, schema[key].type);
        }
      }

      const withDefaults = applyDefaults(cleanDoc, schema);
      const errors = validate(withDefaults, schema);

      if (errors.length > 0) {
        return { ok: false, errors };
      }

      const now = new Date();

      const doc = {
        ...withDefaults,
        createdAt: now,
        updatedAt: now
      };

      collection.insertOne(doc);

      return { ok: true, doc };
    }
  };
}
const cleanPosts = {
  docs: [],
  insertOne(doc) {
    const _id = this.docs.length + 1;
    const savedDoc = { _id, ...doc };
    this.docs.push(savedDoc);
    return { acknowledged: true, insertedId: _id };
  }
};

const Post = defineModel(postSchemaDef, cleanPosts);

console.log("\n===== PART B — your mini-ODM =====");

for (const body of requestsFromTheInternet) {
  const result = Post.create(body);

  console.log(
    result.ok ? "ACCEPTED " : "REJECTED ",
    result.ok ? result.doc : result.errors
  );
}

// TODO B6 (write your answer as a comment):
// How many lines is your mini-ODM? Approximately 75 lines.
// Which job was most annoying? Validation.
// What protects a route that calls cleanPosts.insertOne() directly?
// Nothing in our mini-ODM; it bypasses the model and its validation.


// ============================================
// PART C — TODO: delete all of that and use the real thing.
//
// Same rules. Fewer lines. Plus hooks, populate, indexes, and a query builder
// you didn't have to write.
// ============================================

let mongoose;
try {
  mongoose = require("mongoose");
} catch {
  console.log("\n===== PART C — skipped: run `npm install mongoose` =====");
}


if (mongoose) {
  // C1 — Create the real Mongoose schema
  const postSchema = new mongoose.Schema(
    {
      title: {
        type: String,
        required: [true, "Title is required"],
        minlength: [3, "Title must be at least 3 characters"],
        maxlength: [200, "Title must be at most 200 characters"],
        trim: true
      },
      content: {
        type: String,
        required: [true, "Content is required"],
        minlength: [10, "Content must be at least 10 characters"]
      },
      author: {
        type: String,
        required: [true, "Author is required"]
      },
      likes: {
        type: Number,
        default: 0
      },
      published: {
        type: Boolean,
        default: true
      }
    },
    { timestamps: true }
  );

  // BONUS — Save hook
  postSchema.pre("save", function (next) {
    this.title = this.title.trim();
    next();
  });

  const MongoosePost = mongoose.model("Post", postSchema);

  // C2 — Validate the four requests offline
  (async () => {
    console.log("\n===== PART C — real Mongoose (offline validation) =====");

    for (const body of requestsFromTheInternet) {
      const doc = new MongoosePost(body);

      try {
        await doc.validate();
        console.log("ACCEPTED ", doc.toObject());
      } catch (err) {
        const errors = Object.values(err.errors).map(e => e.message);
        console.log("REJECTED ", errors);
      }
    }

    // C3 — Test the typo'd field
    const typoDoc = new MongoosePost(requestsFromTheInternet[1]);

    console.log("\n===== C3 — typo test =====");
    console.log("title:", typoDoc.title);
    console.log("titel:", typoDoc.titel);

    // C4 — Real database round trip (only if URI is configured)
    if (process.env.MONGODB_URI) {
      try {
        await mongoose.connect(process.env.MONGODB_URI);

        const savedPost = await MongoosePost.create({
          title: "Database round trip test",
          content: "Testing a real database connection.",
          author: "wycliffe12"
        });

        console.log("\nCreated post:", savedPost._id);

        const foundPost = await MongoosePost.findById(
          savedPost._id.toString()
        );

        console.log("Found using string ID:", foundPost ? "YES" : "NO");

        // Without runValidators, the invalid title can be saved
        const unsafeUpdate = await MongoosePost.findByIdAndUpdate(
          savedPost._id,
          { title: "x" },
          { new: true }
        );

        console.log("Update without validators:", unsafeUpdate.title);

        // With runValidators, the invalid title is rejected
        try {
          await MongoosePost.findByIdAndUpdate(
            savedPost._id,
            { title: "x" },
            { new: true, runValidators: true }
          );
        } catch (err) {
          console.log("Update with validators rejected:",
            Object.values(err.errors).map(e => e.message));
        }

      } catch (err) {
        console.log("Database error:", err.message);
      } finally {
        await mongoose.disconnect();
      }
    } else {
      console.log("\nC4 skipped: MONGODB_URI is not configured.");
    }
  })();
}


// ============================================
// BONUS — the thing your mini-ODM could never do cleanly: HOOKS.
//
// TODO: add this to your schema and explain what it protects:
//
//   postSchema.pre("save", function (next) {
//     this.title = this.title.trim();
//     next();
//   });
//
// It runs on EVERY save, from EVERY route, forever — including routes written by
// someone who never read your code. That is the whole argument for an ORM in one
// feature, and next lesson it's what stops a plaintext password reaching your
// database.
//
// TODO (honest counter-argument, answer as a comment):
//   Name one thing an ORM/ODM makes WORSE. Then answer this: your Mongoose rules
//   live in your Node app. What enforces them when someone edits a document
//   directly in MongoDB Compass? What would a SQL database have done instead?
// ============================================

// BONUS ANSWERS:
//
// The save hook protects data by trimming the title before every document save.
// It ensures that all routes using save() apply the same rule.
//
// One disadvantage of an ODM is that it adds abstraction and can make complex
// database queries harder to understand or optimize.
//
// Mongoose rules live in the Node application. Direct edits in MongoDB Compass
// can bypass those Mongoose validation rules unless database-level validation
// is also configured.
//
// A SQL database can enforce constraints such as NOT NULL and UNIQUE directly
// at the database level.