import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-it-in-prod";

// Middleware to verify JWT token
const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: "No token provided" });

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ message: "Invalid or expired token" });
    (req as any).user = user;
    next();
  });
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // === Auth Routes ===

  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);

      // Check if user exists
      const existingUser = await storage.getUserByUsername(input.username);
      const existingEmail = await storage.getUserByEmail(input.email);

      if (existingUser || existingEmail) {
        return res.status(409).json({ message: "Username or Email already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(input.password, 10);
      
      // Create user
      const newUser = await storage.createUser({ ...input, password: hashedPassword });

      // Sign Token
      const token = jwt.sign({ id: newUser.id, username: newUser.username }, JWT_SECRET, { expiresIn: '24h' });

      // Return without password
      const { password, ...userWithoutPassword } = newUser;
      res.status(201).json({ token, user: userWithoutPassword });

    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      const user = await storage.getUserByEmail(input.email) || await storage.getUserByUsername(input.email); // Allow login by email or username logic if we wanted, but schema says email.

      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const validPassword = await bcrypt.compare(input.password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
      const { password, ...userWithoutPassword } = user;
      res.json({ token, user: userWithoutPassword });

    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.get(api.auth.me.path, authenticateToken, async (req, res) => {
    const userId = (req as any).user.id;
    const user = await storage.getUser(userId);
    if (!user) return res.status(401).json({ message: "User not found" });
    
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  // === Post Routes ===

  app.get(api.posts.list.path, async (req, res) => {
    const posts = await storage.getPosts();
    res.json(posts);
  });

  app.post(api.posts.create.path, authenticateToken, async (req, res) => {
    try {
      const input = api.posts.create.input.parse(req.body);
      const userId = (req as any).user.id;
      const post = await storage.createPost({ ...input, authorId: userId });
      res.status(201).json(post);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.get(api.posts.get.path, async (req, res) => {
    const post = await storage.getPost(Number(req.params.id));
    if (!post) return res.status(404).json({ message: "Post not found" });
    
    const comments = await storage.getCommentsForPost(post.id);
    res.json({ ...post, comments });
  });

  app.put(api.posts.update.path, authenticateToken, async (req, res) => {
    const postId = Number(req.params.id);
    const userId = (req as any).user.id;
    
    const existingPost = await storage.getPost(postId);
    if (!existingPost) return res.status(404).json({ message: "Post not found" });
    
    if (existingPost.authorId !== userId) {
      return res.status(403).json({ message: "You can only edit your own posts" });
    }

    try {
      const input = api.posts.update.input.parse(req.body);
      const updated = await storage.updatePost(postId, input);
      res.json(updated);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.delete(api.posts.delete.path, authenticateToken, async (req, res) => {
    const postId = Number(req.params.id);
    const userId = (req as any).user.id;
    
    const existingPost = await storage.getPost(postId);
    if (!existingPost) return res.status(404).json({ message: "Post not found" });
    
    if (existingPost.authorId !== userId) {
      return res.status(403).json({ message: "You can only delete your own posts" });
    }

    await storage.deletePost(postId);
    res.status(204).send();
  });

  // === Comment Routes ===

  app.post(api.comments.create.path, authenticateToken, async (req, res) => {
    try {
      const input = api.comments.create.input.parse(req.body);
      const postId = Number(req.params.postId);
      const userId = (req as any).user.id;

      // Check if post exists
      const post = await storage.getPost(postId);
      if (!post) return res.status(404).json({ message: "Post not found" });

      const comment = await storage.createComment({ ...input, postId, authorId: userId });
      res.status(201).json(comment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // Seeding (Dev only)
  if (process.env.NODE_ENV !== 'production') {
    const existingUser = await storage.getUserByUsername("demo");
    if (!existingUser) {
      console.log("Seeding database...");
      const hashedPassword = await bcrypt.hash("demo123", 10);
      const user = await storage.createUser({
        username: "demo",
        email: "demo@devconnect.com",
        password: hashedPassword,
        name: "Demo User",
        bio: "Full stack developer and open source enthusiast."
      });
      
      const post = await storage.createPost({
        title: "Welcome to DevConnect!",
        content: "This is a platform for developers to connect, share, and grow. Feel free to create your own posts and comments!",
        authorId: user.id
      });
      
      await storage.createComment({
        content: "Great to be here! 🎉",
        postId: post.id,
        authorId: user.id
      });
      console.log("Seeding complete!");
    }
  }

  return httpServer;
}
