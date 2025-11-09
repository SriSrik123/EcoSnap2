import { z } from "zod";

// User schema
export const userSchema = z.object({
  id: z.string(),
  email: z.string().email().nullable().optional(),
  firstName: z.string().nullable().optional(),
  lastName: z.string().nullable().optional(),
  profileImageUrl: z.string().nullable().optional(),
  totalPoints: z.number().default(0),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const insertUserSchema = userSchema.omit({
  id: true,
  totalPoints: true,
  createdAt: true,
  updatedAt: true,
});

export const upsertUserSchema = userSchema.omit({
  totalPoints: true,
  createdAt: true,
  updatedAt: true,
});

// Report schema
export const reportSchema = z.object({
  id: z.string(),
  userId: z.string(),
  classification: z.string(), // 'pollution' or 'plant'
  imageUrl: z.string(),
  title: z.string(),
  description: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  location: z.string(),
  
  // AI Analysis fields
  aiConfidence: z.number(), // 0-1 from Gemini
  aiClassification: z.string().nullable().optional(),
  
  // Pollution-specific fields
  pollutionType: z.string().nullable().optional(), // 'plastic', 'oil', 'chemical', etc.
  severity: z.number().nullable().optional(), // 0-100
  
  // Plant-specific fields
  speciesName: z.string().nullable().optional(),
  scientificName: z.string().nullable().optional(),
  rarity: z.string().nullable().optional(), // 'common', 'uncommon', 'rare', 'legendary', 'mythic'
  
  // Trust and engagement
  trustScore: z.number().default(1.0), // Calculated from verifications
  verificationCount: z.number().default(0),
  positiveVerifications: z.number().default(0),
  negativeVerifications: z.number().default(0),
  
  likes: z.number().default(0),
  comments: z.number().default(0),
  
  pointsAwarded: z.number().default(0),
  
  createdAt: z.date().optional(),
});

export const insertReportSchema = reportSchema.omit({
  id: true,
  trustScore: true,
  verificationCount: true,
  positiveVerifications: true,
  negativeVerifications: true,
  likes: true,
  comments: true,
  pointsAwarded: true,
  createdAt: true,
});

// Verification schema
export const verificationSchema = z.object({
  id: z.string(),
  reportId: z.string(),
  userId: z.string(),
  isPositive: z.boolean(), // true = confirm, false = dispute
  comment: z.string().nullable().optional(),
  createdAt: z.date().optional(),
});

export const insertVerificationSchema = verificationSchema.omit({
  id: true,
  createdAt: true,
});

// Like schema
export const likeSchema = z.object({
  id: z.string(),
  reportId: z.string(),
  userId: z.string(),
  createdAt: z.date().optional(),
});

export const insertLikeSchema = likeSchema.omit({
  id: true,
  createdAt: true,
});

// UserPlant schema
export const userPlantSchema = z.object({
  id: z.string(),
  userId: z.string(),
  reportId: z.string(),
  scientificName: z.string(),
  commonName: z.string(),
  rarity: z.string(),
  pointsEarned: z.number(),
  discoveredAt: z.date().optional(),
});

export const insertUserPlantSchema = userPlantSchema.omit({
  id: true,
  discoveredAt: true,
});

// Notification schema
export const notificationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  type: z.string(), // 'verification', 'points', 'badge', 'nearby'
  title: z.string(),
  description: z.string(),
  isRead: z.boolean().default(false),
  relatedReportId: z.string().nullable().optional(),
  createdAt: z.date().optional(),
});

export const insertNotificationSchema = notificationSchema.omit({
  id: true,
  isRead: true,
  createdAt: true,
});

// Types
export type User = z.infer<typeof userSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = z.infer<typeof upsertUserSchema>;

export type Report = z.infer<typeof reportSchema>;
export type InsertReport = z.infer<typeof insertReportSchema>;

export type Verification = z.infer<typeof verificationSchema>;
export type InsertVerification = z.infer<typeof insertVerificationSchema>;

export type Like = z.infer<typeof likeSchema>;
export type InsertLike = z.infer<typeof insertLikeSchema>;

export type UserPlant = z.infer<typeof userPlantSchema>;
export type InsertUserPlant = z.infer<typeof insertUserPlantSchema>;

export type Notification = z.infer<typeof notificationSchema>;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
