import { db } from "./db";
import { users, posts, comments, type User, type InsertUser, type Post, type InsertPost, type Comment, type InsertComment } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Post operations
  getPosts(): Promise<(Post & { author: { username: string; name: string } })[]>;
  getPost(id: number): Promise<(Post & { author: { username: string; name: string } }) | undefined>;
  createPost(post: InsertPost & { authorId: number }): Promise<Post>;
  updatePost(id: number, post: Partial<InsertPost>): Promise<Post | undefined>;
  deletePost(id: number): Promise<void>;

  // Comment operations
  createComment(comment: InsertComment & { authorId: number, postId: number }): Promise<Comment>;
  getCommentsForPost(postId: number): Promise<(Comment & { author: { username: string; name: string } })[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getPosts(): Promise<(Post & { author: { username: string; name: string } })[]> {
    return await db.query.posts.findMany({
      orderBy: [desc(posts.createdAt)],
      with: {
        author: {
          columns: {
            username: true,
            name: true,
          }
        }
      }
    });
  }

  async getPost(id: number): Promise<(Post & { author: { username: string; name: string } }) | undefined> {
    return await db.query.posts.findFirst({
      where: eq(posts.id, id),
      with: {
        author: {
          columns: {
            username: true,
            name: true,
          }
        }
      }
    });
  }

  async createPost(post: InsertPost & { authorId: number }): Promise<Post> {
    const [newPost] = await db.insert(posts).values(post).returning();
    return newPost;
  }

  async updatePost(id: number, updates: Partial<InsertPost>): Promise<Post | undefined> {
    const [updatedPost] = await db.update(posts).set(updates).where(eq(posts.id, id)).returning();
    return updatedPost;
  }

  async deletePost(id: number): Promise<void> {
    await db.delete(posts).where(eq(posts.id, id));
  }

  async createComment(comment: InsertComment & { authorId: number, postId: number }): Promise<Comment> {
    const [newComment] = await db.insert(comments).values(comment).returning();
    return newComment;
  }

  async getCommentsForPost(postId: number): Promise<(Comment & { author: { username: string; name: string } })[]> {
    return await db.query.comments.findMany({
      where: eq(comments.postId, postId),
      orderBy: [desc(comments.createdAt)],
      with: {
        author: {
          columns: {
            username: true,
            name: true,
          }
        }
      }
    });
  }
}

export const storage = new DatabaseStorage();
