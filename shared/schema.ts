import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const detectionResults = pgTable("detection_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  objectClass: text("object_class").notNull(),
  confidence: real("confidence").notNull(),
  boundingBox: jsonb("bounding_box").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  imageData: text("image_data"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertDetectionResultSchema = createInsertSchema(detectionResults).pick({
  objectClass: true,
  confidence: true,
  boundingBox: true,
  imageData: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type DetectionResult = typeof detectionResults.$inferSelect;
export type InsertDetectionResult = z.infer<typeof insertDetectionResultSchema>;

// Frontend types for real-time detection
export interface DetectedObject {
  id: string;
  class: string;
  confidence: number;
  bbox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  timestamp: number;
}

export interface PerformanceMetrics {
  inferenceTime: number;
  fps: number;
  objectCount: number;
  memoryUsage: number;
}
