import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer } from "ws";
import { storage } from "./storage";
import { verifyFirebaseToken } from "./firebaseAdmin";
import { analyzeImage, calculatePlantPoints, calculatePollutionPoints, calculateTrustScore } from "./services/gemini";
import { getSustainabilityNews } from "./services/xai";
import { insertReportSchema, insertVerificationSchema, insertLikeSchema } from "@shared/schema";
import { z } from "zod";

// Note: Image uploads are handled client-side via Firebase Storage

export async function registerRoutes(app: Express): Promise<Server> {
  // Firebase Admin SDK handles authentication via ID token verification

  const httpServer = createServer(app);
  const wss = new WebSocketServer({ 
    server: httpServer,
    path: "/ws"  // Use a specific path to avoid conflicts with Vite's HMR WebSocket
  });

  // WebSocket connection handling
  wss.on("connection", (ws) => {
    console.log("EcoSnap WebSocket client connected");

    ws.on("message", (message) => {
      console.log("Received:", message.toString());
    });

    ws.on("close", () => {
      console.log("EcoSnap WebSocket client disconnected");
    });
  });

  // Broadcast to all connected WebSocket clients
  function broadcast(data: any) {
    wss.clients.forEach((client) => {
      if (client.readyState === 1) {
        client.send(JSON.stringify(data));
      }
    });
  }

  // ============ AUTH ============
  // Firebase handles authentication on the client side
  // No server-side auth routes needed for now

  // ============ REPORTS ============

  // Get feed reports
  app.get("/api/reports/feed", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const reports = await storage.getFeedReports(limit);
      
      // Enrich with user data
      const enrichedReports = await Promise.all(
        reports.map(async (report) => {
          const user = await storage.getUser(report.userId);
          const displayName = user?.firstName && user?.lastName 
            ? `${user.firstName} ${user.lastName}`
            : user?.email || "Unknown";
          return {
            ...report,
            username: displayName,
            userAvatar: user?.profileImageUrl,
          };
        })
      );

      res.json(enrichedReports);
    } catch (error) {
      console.error("Error fetching feed:", error);
      res.status(500).json({ error: "Failed to fetch feed" });
    }
  });

  // Get report by ID
  app.get("/api/reports/:id", async (req, res) => {
    try {
      const report = await storage.getReport(req.params.id);
      if (!report) {
        return res.status(404).json({ error: "Report not found" });
      }

      const user = await storage.getUser(report.userId);
      const displayName = user?.firstName && user?.lastName 
        ? `${user.firstName} ${user.lastName}`
        : user?.email || "Unknown";
      res.json({
        ...report,
        username: displayName,
        userAvatar: user?.profileImageUrl,
      });
    } catch (error) {
      console.error("Error fetching report:", error);
      res.status(500).json({ error: "Failed to fetch report" });
    }
  });

  // Image uploads are handled directly via Firebase Storage on the client
  // No server-side upload URL generation needed

  // Create report (with image upload and AI analysis)
  app.post("/api/reports", verifyFirebaseToken, async (req, res) => {
    try {
      const userId = req.user!.uid;

      if (!req.body.imageUrl) {
        return res.status(400).json({ error: "Image URL is required" });
      }

      if (!req.body.imageBase64) {
        return res.status(400).json({ error: "Image data is required for AI analysis" });
      }

      const classification = req.body.classification as "pollution" | "plant";

      // Analyze image with Gemini AI
      const analysis = await analyzeImage(req.body.imageBase64, classification);

      // Calculate points
      let points = 0;
      let rarity = null;
      let pollutionType = null;
      let severity = null;
      let speciesName = null;
      let scientificName = null;

      if (analysis.classification === "pollution") {
        points = calculatePollutionPoints();
        pollutionType = analysis.pollutionType;
        severity = analysis.severity;
      } else {
        rarity = analysis.rarity;
        points = calculatePlantPoints(analysis.rarity);
        speciesName = analysis.speciesName;
        scientificName = analysis.scientificName;
      }

      // Use the imageUrl directly from Firebase Storage
      const imageUrl = req.body.imageUrl;

      // Create report
      const reportData = insertReportSchema.parse({
        userId,
        classification,
        imageUrl,
        title: req.body.title || analysis.description,
        description: req.body.description || analysis.description,
        latitude: parseFloat(req.body.latitude),
        longitude: parseFloat(req.body.longitude),
        location: req.body.location || "Unknown location",
        aiConfidence: analysis.confidence,
        aiClassification: classification,
        pollutionType,
        severity,
        speciesName,
        scientificName,
        rarity,
        trustScore: analysis.confidence,
        pointsAwarded: points,
      });

      const report = await storage.createReport(reportData);

      // Update user points
      await storage.updateUserPoints(userId, points);

      // Add to user's plant collection if it's a plant
      if (analysis.classification === "plant") {
        await storage.addUserPlant({
          userId,
          reportId: report.id,
          scientificName: analysis.scientificName,
          commonName: analysis.speciesName,
          rarity: analysis.rarity,
          pointsEarned: points,
        });
      }

      // Broadcast new report via WebSocket
      broadcast({
        type: "new_report",
        data: report,
      });

      res.json(report);
    } catch (error) {
      console.error("Error creating report:", error);
      res.status(500).json({ error: "Failed to create report" });
    }
  });

  // Get nearby reports
  app.get("/api/reports/nearby/:lat/:lng", async (req, res) => {
    try {
      const latitude = parseFloat(req.params.lat);
      const longitude = parseFloat(req.params.lng);
      const radiusKm = parseInt(req.query.radius as string) || 10;

      const reports = await storage.getNearbyReports(latitude, longitude, radiusKm);

      // Enrich with user data
      const enrichedReports = await Promise.all(
        reports.map(async (report) => {
          const user = await storage.getUser(report.userId);
          const displayName = user?.firstName && user?.lastName 
            ? `${user.firstName} ${user.lastName}`
            : user?.email || "Unknown";
          return {
            ...report,
            username: displayName,
            userAvatar: user?.profileImageUrl,
          };
        })
      );

      res.json(enrichedReports);
    } catch (error) {
      console.error("Error fetching nearby reports:", error);
      res.status(500).json({ error: "Failed to fetch nearby reports" });
    }
  });

  // ============ VERIFICATIONS ============

  // Create verification
  app.post("/api/verifications", verifyFirebaseToken, async (req, res) => {
    try {
      const userId = req.user!.uid;

      const verificationData = insertVerificationSchema.parse({
        reportId: req.body.reportId,
        userId,
        isPositive: req.body.isPositive,
        comment: req.body.comment,
      });

      // Check if user already verified this report
      const hasVerified = await storage.hasUserVerifiedReport(userId, req.body.reportId);
      if (hasVerified) {
        return res.status(400).json({ error: "You have already verified this report" });
      }

      const verification = await storage.createVerification(verificationData);

      // Update report verification count
      await storage.updateReportVerificationCount(req.body.reportId, req.body.isPositive);

      // Get updated report and recalculate trust score
      const report = await storage.getReport(req.body.reportId);
      if (report) {
        const newTrustScore = calculateTrustScore(
          report.aiConfidence,
          report.positiveVerifications,
          report.negativeVerifications
        );
        await storage.updateReportTrustScore(req.body.reportId, newTrustScore);

        // Award points to verifier
        const verificationPoints = 15;
        await storage.updateUserPoints(userId, verificationPoints);

        // Broadcast trust score update via WebSocket
        broadcast({
          type: "trust_score_update",
          data: {
            reportId: req.body.reportId,
            trustScore: newTrustScore,
          },
        });

        // Create notification for report owner
        await storage.createNotification({
          userId: report.userId,
          type: "verification",
          title: "New Verification",
          description: `Your report received a ${req.body.isPositive ? "positive" : "negative"} verification`,
          relatedReportId: req.body.reportId,
        });
      }

      res.json(verification);
    } catch (error) {
      console.error("Error creating verification:", error);
      res.status(500).json({ error: "Failed to create verification" });
    }
  });

  // ============ LIKES ============

  // Toggle like
  app.post("/api/likes/toggle", verifyFirebaseToken, async (req, res) => {
    try {
      const userId = req.user!.uid;
      const { reportId } = req.body;

      const hasLiked = await storage.hasUserLikedReport(userId, reportId);

      if (hasLiked) {
        await storage.deleteLike(userId, reportId);
        await storage.decrementReportLikes(reportId);
        res.json({ liked: false });
      } else {
        await storage.createLike({ userId, reportId });
        await storage.incrementReportLikes(reportId);
        res.json({ liked: true });
      }
    } catch (error) {
      console.error("Error toggling like:", error);
      res.status(500).json({ error: "Failed to toggle like" });
    }
  });

  // ============ LEADERBOARD ============

  // Get global leaderboard
  app.get("/api/leaderboard/global", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const users = await storage.getGlobalLeaderboard(limit);

      const leaderboard = users.map((user, index) => {
        const displayName = user.firstName && user.lastName 
          ? `${user.firstName} ${user.lastName}`
          : user.email || "Unknown";
        return {
          rank: index + 1,
          username: displayName,
          points: user.totalPoints,
          avatarUrl: user.profileImageUrl,
        };
      });

      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  // ============ SUSTAINABILITY NEWS ============

  // Get sustainability news from XAI
  app.get("/api/news/sustainability", async (req, res) => {
    try {
      const location = req.query.location as string | undefined;
      const news = await getSustainabilityNews(location);
      res.json(news);
    } catch (error) {
      console.error("Error fetching sustainability news:", error);
      res.status(500).json({ error: "Failed to fetch sustainability news" });
    }
  });

  // ============ USER PLANTS ============

  // Get user's plant collection
  app.get("/api/plants/:userId", async (req, res) => {
    try {
      const plants = await storage.getUserPlants(req.params.userId);
      res.json(plants);
    } catch (error) {
      console.error("Error fetching plants:", error);
      res.status(500).json({ error: "Failed to fetch plants" });
    }
  });

  // ============ NOTIFICATIONS ============

  // Get user notifications
  app.get("/api/notifications/:userId", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const notifications = await storage.getUserNotifications(req.params.userId, limit);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  // Mark notification as read
  app.patch("/api/notifications/:id/read", async (req, res) => {
    try {
      await storage.markNotificationAsRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ error: "Failed to mark notification as read" });
    }
  });

  // Images are served directly from Firebase Storage
  // No server-side image serving needed

  return httpServer;
}
