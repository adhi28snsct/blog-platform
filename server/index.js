import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import postRoutes from './routes/postRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

dotenv.config();
const app = express();

// ✅ Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // Required for form-data

// ✅ Route registration
app.use('/api/auth', authRoutes);       // Login, register
app.use('/api/blogs', blogRoutes);      // Blog-level routes (if separate from posts)
app.use('/api/posts', postRoutes);      // Post CRUD
app.use('/api/posts', commentRoutes);   // Comment actions (nested under posts)
app.use('/api/admin', adminRoutes);     // Admin analytics & moderation

// Health check
app.get("/", (req, res) => {
  res.send("Blog API is running 🚀");
});


// ✅ DB connection + server start
connectDB().then(() => {
  app.listen(process.env.PORT || 5000, () =>
    console.log(`🚀 Server running on port ${process.env.PORT || 5000}`)
  );
});