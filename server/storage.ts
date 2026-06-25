import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import {
  users,
  questions,
  interviewSessions,
  sessionAnswers,
  badges,
  userBadges,
  offlineQuestionPacks,
  type User,
  type InsertUser,
  type Question,
  type InsertQuestion,
  type InterviewSession,
  type InsertSession,
  type SessionAnswer,
  type InsertAnswer,
  type Badge,
  type InsertBadge,
  type UserBadge,
  type InsertUserBadge,
  type OfflineQuestionPack,
} from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  getQuestions(
    role: string,
    difficulty: string,
    limit?: number,
  ): Promise<Question[]>;
  createQuestion(question: InsertQuestion): Promise<Question>;
  getQuestionById(id: string): Promise<Question | undefined>;

  createSession(session: InsertSession): Promise<InterviewSession>;
  getSession(id: string): Promise<InterviewSession | undefined>;
  updateSession(
    id: string,
    updates: Partial<InterviewSession>,
  ): Promise<InterviewSession | undefined>;
  getUserSessions(userId: string): Promise<InterviewSession[]>;

  createAnswer(answer: InsertAnswer): Promise<SessionAnswer>;
  getSessionAnswers(sessionId: string): Promise<SessionAnswer[]>;
  updateAnswer(
    id: string,
    updates: Partial<SessionAnswer>,
  ): Promise<SessionAnswer | undefined>;

  getAllBadges(): Promise<Badge[]>;
  createBadge(badge: InsertBadge): Promise<Badge>;
  getUserBadges(userId: string): Promise<(UserBadge & { badge: Badge })[]>;
  unlockBadge(userId: string, badgeId: string): Promise<UserBadge>;

  getOfflineQuestionPack(
    role: string,
    difficulty: string,
  ): Promise<OfflineQuestionPack | undefined>;
  upsertOfflineQuestionPack(
    role: string,
    difficulty: string,
    questionsData: object[],
  ): Promise<OfflineQuestionPack>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(
    id: string,
    updates: Partial<User>,
  ): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getQuestions(
    role: string,
    difficulty: string,
    limit = 5,
  ): Promise<Question[]> {
    const { and } = await import("drizzle-orm");
    return db
      .select()
      .from(questions)
      .where(
        and(eq(questions.role, role), eq(questions.difficulty, difficulty)),
      )
      .limit(limit);
  }

  async createQuestion(question: InsertQuestion): Promise<Question> {
    const [q] = await db.insert(questions).values(question).returning();
    return q;
  }

  async getQuestionById(id: string): Promise<Question | undefined> {
    const [q] = await db.select().from(questions).where(eq(questions.id, id));
    return q;
  }

  async createSession(session: InsertSession): Promise<InterviewSession> {
    const [s] = await db.insert(interviewSessions).values(session).returning();
    return s;
  }

  async getSession(id: string): Promise<InterviewSession | undefined> {
    const [s] = await db
      .select()
      .from(interviewSessions)
      .where(eq(interviewSessions.id, id));
    return s;
  }

  async updateSession(
    id: string,
    updates: Partial<InterviewSession>,
  ): Promise<InterviewSession | undefined> {
    const [s] = await db
      .update(interviewSessions)
      .set(updates)
      .where(eq(interviewSessions.id, id))
      .returning();
    return s;
  }

  async getUserSessions(userId: string): Promise<InterviewSession[]> {
    return db
      .select()
      .from(interviewSessions)
      .where(eq(interviewSessions.userId, userId))
      .orderBy(desc(interviewSessions.createdAt));
  }

  async createAnswer(answer: InsertAnswer): Promise<SessionAnswer> {
    const [a] = await db.insert(sessionAnswers).values(answer).returning();
    return a;
  }

  async getSessionAnswers(sessionId: string): Promise<SessionAnswer[]> {
    return db
      .select()
      .from(sessionAnswers)
      .where(eq(sessionAnswers.sessionId, sessionId));
  }

  async updateAnswer(
    id: string,
    updates: Partial<SessionAnswer>,
  ): Promise<SessionAnswer | undefined> {
    const [a] = await db
      .update(sessionAnswers)
      .set(updates)
      .where(eq(sessionAnswers.id, id))
      .returning();
    return a;
  }

  async getAllBadges(): Promise<Badge[]> {
    return db.select().from(badges);
  }

  async createBadge(badge: InsertBadge): Promise<Badge> {
    const [b] = await db.insert(badges).values(badge).returning();
    return b;
  }

  async getUserBadges(
    userId: string,
  ): Promise<(UserBadge & { badge: Badge })[]> {
    const result = await db
      .select()
      .from(userBadges)
      .innerJoin(badges, eq(userBadges.badgeId, badges.id))
      .where(eq(userBadges.userId, userId));

    return result.map((r) => ({ ...r.user_badges, badge: r.badges }));
  }

  async unlockBadge(userId: string, badgeId: string): Promise<UserBadge> {
    const [ub] = await db
      .insert(userBadges)
      .values({ userId, badgeId })
      .returning();
    return ub;
  }

  async getOfflineQuestionPack(
    role: string,
    difficulty: string,
  ): Promise<OfflineQuestionPack | undefined> {
    const [pack] = await db
      .select()
      .from(offlineQuestionPacks)
      .where(eq(offlineQuestionPacks.role, role));
    return pack;
  }

  async upsertOfflineQuestionPack(
    role: string,
    difficulty: string,
    questionsData: object[],
  ): Promise<OfflineQuestionPack> {
    const existing = await this.getOfflineQuestionPack(role, difficulty);
    if (existing) {
      const [pack] = await db
        .update(offlineQuestionPacks)
        .set({
          questions: questionsData,
          version: existing.version + 1,
          updatedAt: new Date(),
        })
        .where(eq(offlineQuestionPacks.id, existing.id))
        .returning();
      return pack;
    }
    const [pack] = await db
      .insert(offlineQuestionPacks)
      .values({ role, difficulty, questions: questionsData })
      .returning();
    return pack;
  }
}

export const storage = new DatabaseStorage();

// ===== AUTH STORAGE (TEMP) =====
export type StorageUser = {
  id: number;
  email: string;
  passwordHash: string;
};

export const Users: StorageUser[] = [];

// ===== RESUME STORAGE (TEMP) =====
export type ResumeRecord = {
  userId: number;
  text: string;
  uploadedAt: Date;
};

export const resumes: ResumeRecord[] = [];

// Exporting types for other modules
export type { ResumeRecord as StorageResume };
