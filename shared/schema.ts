import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  xp: integer("xp").notNull().default(0),
  level: integer("level").notNull().default(1),
  streak: integer("streak").notNull().default(0),
  lastActiveDate: text("last_active_date"),
  role: text("role").notNull().default("user"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const questions = pgTable("questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  text: text("text").notNull(),
  role: text("role").notNull(),
  difficulty: text("difficulty").notNull(),
  category: text("category"),
  isOffline: boolean("is_offline").notNull().default(false),
});

export const insertQuestionSchema = createInsertSchema(questions).omit({
  id: true,
});

export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type Question = typeof questions.$inferSelect;

export const interviewSessions = pgTable("interview_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  role: text("role").notNull(),
  difficulty: text("difficulty").notNull(),
  mode: text("mode").notNull().default("standard"),
  company: text("company"),
  overallScore: real("overall_score"),
  relevanceScore: real("relevance_score"),
  fluencyScore: real("fluency_score"),
  confidenceScore: real("confidence_score"),
  engagementScore: real("engagement_score"),
  keywords: text("keywords").array(),
  suggestions: text("suggestions").array(),
  duration: integer("duration"),
  facialAnalysis: jsonb("facial_analysis"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertSessionSchema = createInsertSchema(interviewSessions).omit({
  id: true,
  completedAt: true,
  createdAt: true,
});

export type InsertSession = z.infer<typeof insertSessionSchema>;
export type InterviewSession = typeof interviewSessions.$inferSelect;

export const sessionAnswers = pgTable("session_answers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => interviewSessions.id).notNull(),
  questionId: varchar("question_id").references(() => questions.id),
  questionText: text("question_text").notNull(),
  transcription: text("transcription"),
  audioUrl: text("audio_url"),
  relevanceScore: real("relevance_score"),
  fluencyScore: real("fluency_score"),
  confidenceScores: jsonb("confidence_scores"),
  engagementScores: jsonb("engagement_scores"),
  keywords: text("keywords").array(),
  feedback: text("feedback"),
  duration: integer("duration"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAnswerSchema = createInsertSchema(sessionAnswers).omit({
  id: true,
  createdAt: true,
});

export type InsertAnswer = z.infer<typeof insertAnswerSchema>;
export type SessionAnswer = typeof sessionAnswers.$inferSelect;

export const badges = pgTable("badges", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  criteria: text("criteria").notNull(),
});

export const insertBadgeSchema = createInsertSchema(badges);

export type InsertBadge = z.infer<typeof insertBadgeSchema>;
export type Badge = typeof badges.$inferSelect;

export const userBadges = pgTable("user_badges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  badgeId: varchar("badge_id").references(() => badges.id).notNull(),
  unlockedAt: timestamp("unlocked_at").notNull().defaultNow(),
});

export const insertUserBadgeSchema = createInsertSchema(userBadges).omit({
  id: true,
  unlockedAt: true,
});

export type InsertUserBadge = z.infer<typeof insertUserBadgeSchema>;
export type UserBadge = typeof userBadges.$inferSelect;

export const offlineQuestionPacks = pgTable("offline_question_packs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  role: text("role").notNull(),
  difficulty: text("difficulty").notNull(),
  questions: jsonb("questions").notNull(),
  version: integer("version").notNull().default(1),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type OfflineQuestionPack = typeof offlineQuestionPacks.$inferSelect;
