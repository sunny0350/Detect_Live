import { type User, type InsertUser, type DetectionResult, type InsertDetectionResult } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  saveDetectionResult(result: InsertDetectionResult): Promise<DetectionResult>;
  getDetectionResults(limit?: number): Promise<DetectionResult[]>;
  clearDetectionResults(): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private detectionResults: Map<string, DetectionResult>;

  constructor() {
    this.users = new Map();
    this.detectionResults = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async saveDetectionResult(insertResult: InsertDetectionResult): Promise<DetectionResult> {
    const id = randomUUID();
    const result: DetectionResult = {
      ...insertResult,
      id,
      timestamp: new Date(),
    };
    this.detectionResults.set(id, result);
    return result;
  }

  async getDetectionResults(limit = 100): Promise<DetectionResult[]> {
    const results = Array.from(this.detectionResults.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
    return results;
  }

  async clearDetectionResults(): Promise<void> {
    this.detectionResults.clear();
  }
}

export const storage = new MemStorage();
