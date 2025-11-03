import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDetectionResultSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Save detection result
  app.post("/api/detections", async (req, res) => {
    try {
      const validatedData = insertDetectionResultSchema.parse(req.body);
      const result = await storage.saveDetectionResult(validatedData);
      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to save detection result" });
    }
  });

  // Get detection results
  app.get("/api/detections", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const results = await storage.getDetectionResults(limit);
      res.json(results);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve detection results" });
    }
  });

  // Clear all detection results
  app.delete("/api/detections", async (req, res) => {
    try {
      await storage.clearDetectionResults();
      res.json({ message: "Detection results cleared" });
    } catch (error) {
      res.status(500).json({ message: "Failed to clear detection results" });
    }
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  const httpServer = createServer(app);
  return httpServer;
}
