import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import OpenAI from "openai";
import mongoose from "mongoose";
import { User as MongoUser, InterviewSession } from "./models/mongo";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import { authMiddleware } from "./middleware/auth.middleware";
import { extractTextFromBuffer } from "./utils/resumeParser";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;
if (MONGO_URI) {
  mongoose
    .connect(MONGO_URI)
    .catch((err) => console.error("MongoDB connection error:", err));
}

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret";

const resumeUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "image/jpeg" || file.mimetype === "image/png") {
      cb(null, true);
    } else {
      cb(new Error("Only .jpg and .png images are accepted"));
    }
  },
});

const upload = multer({ storage: multer.memoryStorage() });

const openaiApiKey = process.env.OPENAI_API_KEY;

const openai = openaiApiKey
  ? new OpenAI({
      apiKey: openaiApiKey,
    })
  : null;

const SALT_ROUNDS = 10;

const structuredQuestions = [
  { id: 1, text: "Explain the concept of Big O notation.", type: "written" },
  {
    id: 2,
    text: "How would you handle a production server going down?",
    type: "solving",
  },
  {
    id: 3,
    text: "Describe your process for debugging a memory leak.",
    type: "solving",
  },
  {
    id: 4,
    text: "Write a function to find the first non-repeating character in a string.",
    type: "coding",
  },
  {
    id: 5,
    text: "Tell me about a time you had to learn a new technology quickly.",
    type: "spoken",
  },
  { id: 6, text: "What is a closure in JavaScript?", type: "written" },
  {
    id: 7,
    text: "How do you prioritize tasks when you have multiple tight deadlines?",
    type: "solving",
  },
  {
    id: 8,
    text: "How would you design a rate limiter for an API?",
    type: "solving",
  },
  { id: 9, text: "Implement a basic throttle function.", type: "coding" },
  { id: 10, text: "Explain how DNS works in simple terms.", type: "spoken" },
];

const roleQuestionBank: Record<string, string[]> = {
  "backend-developer": [
    "Explain the difference between REST and GraphQL APIs. When would you choose one over the other?",
    "How would you design a caching strategy for a high-traffic application?",
    "Tell me about a time you had to optimize database performance. What approach did you take?",
    "How do you ensure code quality and maintainability in a large codebase?",
    "Describe your experience with microservices architecture.",
  ],
  "frontend-developer": [
    "What are the key differences between React and Vue.js? Which do you prefer and why?",
    "How would you optimize the performance of a React application?",
    "Explain your approach to responsive design and cross-browser compatibility.",
    "How do you manage state in large-scale frontend applications?",
    "Describe a challenging UI problem you solved.",
  ],
  "product-manager": [
    "How do you prioritize features when resources are limited?",
    "Tell me about a product launch that didn't go as planned. What did you learn?",
    "How do you gather and incorporate user feedback into product decisions?",
    "Describe your approach to creating a product roadmap.",
    "How do you measure the success of a product feature?",
  ],
  "fullstack-developer": [
    "How do you decide when to use server-side rendering versus client-side rendering?",
    "Describe your approach to building scalable full-stack applications.",
    "How do you handle authentication and authorization across the stack?",
    "What's your strategy for managing technical debt?",
    "Describe a complex feature you built end-to-end.",
  ],
  "data-analyst": [
    "How do you approach cleaning and preparing data for analysis?",
    "Describe a time when your analysis led to a significant business decision.",
    "What tools and techniques do you use for data visualization?",
    "How do you communicate complex findings to non-technical stakeholders?",
    "Describe your experience with A/B testing and statistical analysis.",
  ],
  "ux-designer": [
    "Walk me through your design process from research to final deliverables.",
    "How do you balance user needs with business requirements?",
    "Describe a time when user research changed your design direction.",
    "How do you measure the success of a design?",
    "How do you collaborate with developers to ensure design fidelity?",
  ],
  default: [
    "Tell me about yourself and why you're interested in this role.",
    "What's your greatest professional achievement?",
    "How do you handle conflict in the workplace?",
    "Where do you see yourself in five years?",
    "Why should we hire you for this position?",
  ],
};

const defaultBadges = [
  {
    id: "first-interview",
    name: "First Steps",
    description: "Complete your first interview",
    icon: "rocket",
    criteria: "complete_1_session",
  },
  {
    id: "clear-communicator",
    name: "Clear Communicator",
    description: "Score 80+ on fluency",
    icon: "message-circle",
    criteria: "fluency_80",
  },
  {
    id: "confident-speaker",
    name: "Confident Speaker",
    description: "Score 85+ on confidence",
    icon: "shield",
    criteria: "confidence_85",
  },
  {
    id: "streak-master",
    name: "Streak Master",
    description: "Maintain 7-day streak",
    icon: "flame",
    criteria: "streak_7",
  },
  {
    id: "perfectionist",
    name: "Perfectionist",
    description: "Score 95+ overall",
    icon: "star",
    criteria: "overall_95",
  },
  {
    id: "tech-guru",
    name: "Tech Guru",
    description: "Complete 10 technical interviews",
    icon: "cpu",
    criteria: "tech_sessions_10",
  },
];

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  await initializeBadges();

  app.post("/api/auth/signup", async (req: Request, res: Response) => {
    try {
      const schema = z.object({
        email: z.string().email(),
        password: z.string().min(6),
      });
      const data = schema.parse(req.body);

      const existing = await storage.getUserByUsername(data.email);
      if (existing) {
        return res.status(400).json({ error: "User already exists" });
      }

      const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
      // In a real app, we'd use storage.createUser, but per instructions we use the temp Users array for now
      const newUser: any = {
        id: Date.now(),
        email: data.email,
        passwordHash,
      };
      const { Users } = await import("./storage");
      (Users as any[]).push(newUser);

      const token = jwt.sign(
        { userId: newUser.id, email: newUser.email },
        JWT_SECRET,
        { expiresIn: "1h" },
      );
      res.json({ token, user: { id: newUser.id, email: newUser.email } });
    } catch (error) {
      res.status(400).json({ error: "Invalid request" });
    }
  });

  app.post(
    "/api/resume/upload",
    authMiddleware,
    upload.single("resume"),
    async (req: any, res: Response) => {
      try {
        if (!req.file) {
          return res.status(400).json({ error: "No file uploaded" });
        }

        const text = await extractTextFromBuffer(
          req.file.buffer,
          req.file.mimetype,
        );

        const { resumes } = await import("./storage");
        resumes.push({
          userId: req.user.userId,
          text,
          uploadedAt: new Date(),
        });

        res.json({
          success: true,
          message: "Resume uploaded successfully",
          extractedText: text,
        });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    },
  );

  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const schema = z.object({
        username: z.string().min(3),
        password: z.string().min(6),
      });
      const data = schema.parse(req.body);

      const existing = await storage.getUserByUsername(data.username);
      if (existing) {
        return res.status(400).json({ error: "Username already exists" });
      }

      const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);
      const role = data.username === "admin@interviewai.com" ? "admin" : "user";

      const [user] = await (
        await import("./db")
      ).db
        .insert((await import("@shared/schema")).users)
        .values({
          username: data.username,
          password: hashedPassword,
          role,
        })
        .returning();
      const { password: _pw, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      res.status(400).json({ error: "Invalid request" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const schema = z.object({
        username: z.string(),
        password: z.string(),
      });
      const data = schema.parse(req.body);

      const user = await storage.getUserByUsername(data.username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const passwordMatch = await bcrypt.compare(data.password, user.password);
      if (!passwordMatch) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const today = new Date().toISOString().split("T")[0];
      let newStreak = user.streak;

      if (user.lastActiveDate) {
        const lastDate = new Date(user.lastActiveDate);
        const todayDate = new Date(today);
        const diffDays = Math.floor(
          (todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24),
        );

        if (diffDays === 1) {
          newStreak = user.streak + 1;
        } else if (diffDays > 1) {
          newStreak = 1;
        }
      } else {
        newStreak = 1;
      }

      await storage.updateUser(user.id, {
        lastActiveDate: today,
        streak: newStreak,
      });

      const { password, ...safeUser } = {
        ...user,
        streak: newStreak,
        lastActiveDate: today,
      };
      res.json({
        userId: user.id,
        name: user.username,
        role: user.role,
      });
    } catch (error) {
      res.status(400).json({ error: "Invalid request" });
    }
  });

  app.get("/api/admin/sessions", async (req: Request, res: Response) => {
    try {
      const userId = req.headers["x-user-id"] as string;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const user = await storage.getUser(userId);
      if (!user || (user as any).role !== "admin") {
        return res.status(403).json({ error: "Forbidden" });
      }

      const { db } = await import("./db");
      const { interviewSessions } = await import("@shared/schema");
      const allSessions = await db.select().from(interviewSessions);

      res.json(
        allSessions.map((s) => ({
          id: s.id,
          userId: s.userId,
          role: s.role,
          overallScore: s.overallScore,
          createdAt: s.createdAt,
        })),
      );
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  app.get("/api/interview/history", async (req: Request, res: Response) => {
    try {
      const userId = req.headers["x-user-id"] as string;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const sessions = await storage.getUserSessions(userId);
      res.json(
        sessions.map((s) => ({
          sessionId: s.id,
          role: s.role,
          difficulty: s.difficulty,
          mode: s.mode,
          company: s.company,
          overallScore: s.overallScore,
          createdAt: s.createdAt,
        })),
      );
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch history" });
    }
  });

  app.get("/api/interview/performance", async (req: Request, res: Response) => {
    try {
      const userId = req.headers["x-user-id"] as string;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const sessions = await storage.getUserSessions(userId);
      const completed = sessions.filter(
        (s) => s.overallScore !== null && s.overallScore !== undefined,
      );
      const scores = completed.map((s) => s.overallScore as number);

      res.json({
        totalSessions: sessions.length,
        averageScore:
          scores.length > 0
            ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
            : 0,
        highestScore: scores.length > 0 ? Math.max(...scores) : 0,
        lowestScore: scores.length > 0 ? Math.min(...scores) : 0,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch performance" });
    }
  });

  app.post("/api/interview/facial", async (req: Request, res: Response) => {
    try {
      const schema = z.object({
        sessionId: z.string(),
        facialData: z.object({
          dominantExpression: z.string(),
          confidence: z.number(),
        }),
      });
      const { sessionId, facialData } = schema.parse(req.body);

      const session = await storage.getSession(sessionId);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      await storage.updateSession(sessionId, {
        facialAnalysis: facialData,
      });

      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: "Invalid request" });
    }
  });

  app.get("/api/users/:id", async (req: Request, res: Response) => {
    const user = await storage.getUser(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    const { password, ...safeUser } = user;
    res.json(safeUser);
  });

  app.get("/api/users/:id/badges", async (req: Request, res: Response) => {
    const userBadges = await storage.getUserBadges(req.params.id);
    const allBadges = await storage.getAllBadges();

    const badgesWithStatus = allBadges.map((badge) => {
      const userBadge = userBadges.find((ub) => ub.badgeId === badge.id);
      return {
        ...badge,
        unlocked: !!userBadge,
        unlockedAt: userBadge?.unlockedAt?.toISOString(),
      };
    });

    res.json(badgesWithStatus);
  });

  app.post("/api/questions/generate", async (req: Request, res: Response) => {
    try {
      const schema = z.object({
        role: z.string(),
        difficulty: z.string(),
        count: z.number().optional().default(5),
      });
      const { role, difficulty, count } = schema.parse(req.body);

      const written = structuredQuestions.find((q) => q.type === "written");
      const solving = structuredQuestions
        .filter((q) => q.type === "solving")
        .slice(0, 2);
      const coding = structuredQuestions.find((q) => q.type === "coding");
      const spoken = structuredQuestions.find((q) => q.type === "spoken");

      const selected = [written, ...solving, coding, spoken].filter(Boolean);

      const questions = selected.map((q: any, i) => ({
        id: `${role}-${difficulty}-${i}`,
        text: q.text,
        role,
        difficulty,
      }));

      return res.json(questions);
    } catch (error) {
      res.status(400).json({ error: "Invalid request" });
    }
  });

  app.post("/api/sessions", async (req: Request, res: Response) => {
    try {
      const schema = z.object({
        userId: z.string().optional(),
        role: z.string(),
        difficulty: z.string(),
        mode: z.enum(["standard", "company"]).optional().default("standard"),
        company: z.string().optional(),
      });
      const data = schema.parse(req.body);

      if (!data.role) {
        return res.status(400).json({ error: "Role is required" });
      }

      let adaptiveDifficulty = data.difficulty;
      if (data.userId) {
        const userSessions = await storage.getUserSessions(data.userId);
        const completedSessions = userSessions
          .filter(
            (s) => s.overallScore !== null && s.overallScore !== undefined,
          )
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          );

        if (completedSessions.length > 0) {
          const lastScore = completedSessions[0].overallScore as number;
          if (lastScore < 40) {
            adaptiveDifficulty = "easy";
          } else if (lastScore <= 75) {
            adaptiveDifficulty = "medium";
          } else {
            adaptiveDifficulty = "hard";
          }
        } else {
          adaptiveDifficulty = "medium";
        }
      }

      const session = await storage.createSession({
        ...data,
        difficulty: adaptiveDifficulty,
        mode: data.mode,
        company: data.mode === "company" ? data.company : null,
      });
      res.json({ ...session, adaptiveDifficulty });
    } catch (error) {
      res.status(400).json({ error: "Invalid request" });
    }
  });

  app.post("/api/generate-questions", async (req: Request, res: Response) => {
    try {
      const schema = z.object({
        role: z.string(),
        difficulty: z.string(),
        mode: z.enum(["online", "offline"]),
        interviewMode: z
          .enum(["standard", "company"])
          .optional()
          .default("standard"),
        company: z.string().optional(),
      });
      const { role, difficulty, mode, interviewMode, company } = schema.parse(
        req.body,
      );

      if (!role) {
        return res.status(400).json({ error: "Role is required" });
      }

      if (mode === "offline") {
        const offlineQuestions = [
          { question: "Explain a technical concept simply.", type: "written" },
          { question: "How do you handle conflict?", type: "solving" },
          { question: "Describe a difficult bug.", type: "solving" },
          { question: "Write a function to reverse a string.", type: "coding" },
          { question: "Tell me about your experience.", type: "spoken" },
        ];
        return res.json({ questions: offlineQuestions });
      }

      const difficultyInstructions: Record<string, string> = {
        easy: "Easy: Concept-based, beginner-friendly questions. Simple coding if applicable.",
        medium:
          "Medium: Scenario-based, practical questions. Intermediate coding if applicable.",
        hard: "Hard: Real-world edge cases, optimization problems, advanced coding patterns.",
        beginner:
          "Easy: Concept-based, beginner-friendly questions. Simple coding if applicable.",
        intermediate:
          "Medium: Scenario-based, practical questions. Intermediate coding if applicable.",
        advanced:
          "Hard: Real-world edge cases, optimization problems, advanced coding patterns.",
      };

      const diffInstruction =
        difficultyInstructions[difficulty] || difficultyInstructions.medium;

      const companyPatterns: Record<string, string> = {
        Google:
          "Focus on DSA (data structures & algorithms) and system thinking questions, similar to Google interviews.",
        Amazon:
          "Focus on Leadership Principles and DSA questions, similar to Amazon interviews.",
        Microsoft:
          "Focus on problem solving and system design questions, similar to Microsoft interviews.",
        TCS: "Focus on concept-based and practical application questions, similar to TCS interviews.",
        Infosys:
          "Focus on basics and application-oriented questions, similar to Infosys interviews.",
      };

      let companyInstruction = "";
      if (interviewMode === "company" && company && companyPatterns[company]) {
        companyInstruction = `\n\nCompany Mode: Generate questions in the style of interviews conducted at ${company}.\n${companyPatterns[company]}`;
      }

      if (openai) {
        const completion = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          max_completion_tokens: 1024,
          messages: [
            {
              role: "system",
              content: `Generate 5 short interview questions (max 2 lines each) for: ${role} (${difficulty}).${companyInstruction}

Order: 1 written, 2 solving, 1 coding (if role needs coding, else written), 1 spoken.
${diffInstruction}

Return JSON: {"questions":[{"question":"...","type":"written|solving|coding|spoken"}]}`,
            },
            {
              role: "user",
              content: `Role: ${role}, Difficulty: ${difficulty}`,
            },
          ],
          response_format: { type: "json_object" },
        });

        const rawContent = completion.choices[0]?.message?.content;
        if (rawContent) {
          let parsedData;
          try {
            parsedData = JSON.parse(rawContent);
          } catch (err) {
            console.error("Failed to parse AI JSON:", rawContent);
            return res.status(500).json({ error: "Invalid AI JSON format" });
          }

          if (!parsedData.questions || !Array.isArray(parsedData.questions)) {
            return res.status(500).json({
              error: "AI response does not contain valid questions array",
            });
          }

          const questions = parsedData.questions;
          return res.json({ questions });
        }
      }

      res.status(500).json({ error: "Failed to generate questions" });
    } catch (error: any) {
      console.error(
        "Generate questions error:",
        error?.message || error,
        error?.response?.data || "",
      );
      res.status(500).json({
        error:
          "Failed to generate questions: " +
          (error?.message || "Unknown error"),
      });
    }
  });

  app.get("/api/sessions/:id", async (req: Request, res: Response) => {
    const session = await storage.getSession(req.params.id);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }
    res.json(session);
  });

  app.get(
    "/api/users/:userId/sessions",
    async (req: Request, res: Response) => {
      const sessions = await storage.getUserSessions(req.params.userId);
      res.json(sessions);
    },
  );

  app.post("/api/sessions/:id/answers", async (req: Request, res: Response) => {
    try {
      const schema = z.object({
        questionText: z.string(),
        questionId: z.string().optional(),
        transcription: z.string().optional(),
        duration: z.number().optional(),
        confidenceScores: z.array(z.number()).optional(),
        engagementScores: z.array(z.number()).optional(),
        relevanceScore: z.number().optional(),
        fluencyScore: z.number().optional(),
        feedback: z.string().optional(),
        keywords: z.array(z.string()).optional(),
      });
      const data = schema.parse(req.body);

      const { questionId, ...answerData } = data;

      const answer = await storage.createAnswer({
        sessionId: req.params.id,
        ...answerData,
        confidenceScores: answerData.confidenceScores,
        engagementScores: answerData.engagementScores,
      });

      res.json(answer);
    } catch (error) {
      console.error("Answer submission error:", error);
      res.status(400).json({ error: "Invalid request" });
    }
  });

  app.post(
    "/api/sessions/:id/complete",
    async (req: Request, res: Response) => {
      try {
        const session = await storage.getSession(req.params.id);
        if (!session) {
          return res.status(404).json({ error: "Session not found" });
        }

        const answers = await storage.getSessionAnswers(req.params.id);

        let totalConfidence = 0;
        let totalEngagement = 0;
        let confidenceCount = 0;
        let engagementCount = 0;
        let totalAiScore = 0;
        let aiScoreCount = 0;

        for (const answer of answers) {
          if (
            answer.confidenceScores &&
            Array.isArray(answer.confidenceScores)
          ) {
            const scores = answer.confidenceScores as number[];
            totalConfidence +=
              scores.reduce((a, b) => a + b, 0) / scores.length;
            confidenceCount++;
          }
          if (
            answer.engagementScores &&
            Array.isArray(answer.engagementScores)
          ) {
            const scores = answer.engagementScores as number[];
            totalEngagement +=
              scores.reduce((a, b) => a + b, 0) / scores.length;
            engagementCount++;
          }
          if (
            answer.relevanceScore !== null &&
            answer.relevanceScore !== undefined
          ) {
            totalAiScore += answer.relevanceScore;
            aiScoreCount++;
          }
        }

        const avgConfidence =
          confidenceCount > 0 ? (totalConfidence / confidenceCount) * 100 : 0;
        const avgEngagement =
          engagementCount > 0 ? (totalEngagement / engagementCount) * 100 : 0;

        let overallScore =
          aiScoreCount > 0 ? Math.round(totalAiScore / aiScoreCount) : 0;

        const facial = session.facialAnalysis as {
          dominantExpression?: string;
          confidence?: number;
        } | null;
        if (
          facial &&
          (facial.dominantExpression === "neutral" ||
            facial.dominantExpression === "happy")
        ) {
          overallScore = Math.min(100, overallScore + 2);
        }

        const relevanceScore = overallScore;
        const fluencyScore = overallScore;

        const duration = answers.reduce((sum, a) => sum + (a.duration || 0), 0);

        const keywords = [
          "communication",
          "teamwork",
          "problem-solving",
          "technical skills",
          "leadership",
        ];
        const suggestions = [
          "Provide more specific examples from your experience",
          "Maintain consistent eye contact with the camera",
          "Speak at a slightly slower pace for better clarity",
        ];

        const updatedSession = await storage.updateSession(req.params.id, {
          overallScore,
          relevanceScore,
          fluencyScore,
          confidenceScore: avgConfidence,
          engagementScore: avgEngagement,
          keywords,
          suggestions,
          duration,
          completedAt: new Date(),
        });

        const questionBreakdown = answers.map((a) => ({
          question: a.questionText,
          type: "conceptual", // Default or derived if stored
          userAnswer: a.transcription || "",
          score: a.relevanceScore || 0,
          feedback: a.feedback || "",
          strengths: Array.isArray(a.keywords) ? a.keywords.join(", ") : "",
          improvements: "", // Can be added if stored in answer
        }));

        if (session.userId) {
          const user = await storage.getUser(session.userId);
          if (user) {
            const xpGained = Math.round(overallScore * 1.5);
            const newXp = user.xp + xpGained;
            const newLevel = Math.floor(newXp / 500) + 1;
            await storage.updateUser(session.userId, {
              xp: newXp,
              level: newLevel,
            });

            await checkAndUnlockBadges(session.userId, {
              overallScore,
              fluencyScore,
              confidenceScore: avgConfidence,
              sessionCount: (await storage.getUserSessions(session.userId))
                .length,
              streak: user.streak,
            });
          }
        }

        res.json({
          overallScore,
          questions: questionBreakdown,
        });
      } catch (error) {
        console.error("Error completing session:", error);
        res.status(500).json({ error: "Failed to complete session" });
      }
    },
  );

  app.post("/api/analyze/transcribe", async (req: Request, res: Response) => {
    try {
      const { audioBase64 } = req.body;

      if (!audioBase64) {
        return res.status(400).json({ error: "No audio data provided" });
      }

      if (!openai) {
        return res.json({
          transcription:
            "This is a mock transcription. OpenAI API key is required for real transcription.",
          keywords: ["mock", "transcription"],
        });
      }

      const audioBuffer = Buffer.from(audioBase64, "base64");

      const audioFile = await OpenAI.toFile(audioBuffer as any, "speech.webm");

      const transcription = await openai.audio.transcriptions.create({
        file: audioFile,
        model: "gpt-4o-mini-transcribe",
      });

      const keywordsCompletion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "Extract 3-5 key professional keywords from this interview response. Return as JSON array.",
          },
          {
            role: "user",
            content: transcription.text,
          },
        ],
        response_format: { type: "json_object" },
      });

      let keywords: string[] = [];
      try {
        const parsed = JSON.parse(
          keywordsCompletion.choices[0]?.message?.content || "{}",
        );
        keywords = parsed.keywords || [];
      } catch {
        keywords = [];
      }

      res.json({
        transcription: transcription.text,
        keywords,
      });
    } catch (error) {
      console.error("Transcription error:", error);
      res.status(500).json({ error: "Failed to transcribe audio" });
    }
  });

  app.post("/api/analyze/score", async (req: Request, res: Response) => {
    try {
      const schema = z.object({
        question: z.string(),
        answer: z.string(),
        role: z.string(),
        type: z.string().optional(),
      });

      const { question, answer, role, type } = schema.parse(req.body);

      if (!openai) {
        return res.json({
          score: 60,
          feedback: "Mock evaluation (OpenAI not connected)",
          strengths: "Basic response",
          improvements: "Enable OpenAI for real scoring",
        });
      }

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        max_completion_tokens: 400,
        messages: [
          {
            role: "system",
            content: `
  You are a strict but fair technical interviewer.

  Score the candidate answer from 0-100.

  Rules:
  0-20 → nonsense or irrelevant
  21-40 → very weak
  41-60 → partially correct
  61-80 → good answer
  81-100 → excellent

  Return ONLY JSON:

  {
  "score": number,
  "feedback": "short explanation",
  "strengths": "short phrase",
  "improvements": "short phrase"
  }
  `,
          },
          {
            role: "user",
            content: `
  Role: ${role}
  Question: ${question}
  Answer: ${answer}
  Type: ${type || "general"}
  `,
          },
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(
        completion.choices[0]?.message?.content || "{}",
      );

      res.json({
        relevanceScore: result.score || 0,
        fluencyScore: result.score || 0,
        feedback: result.feedback || "",
        keywords: [],
      });
    } catch (error) {
      console.error("Scoring error:", error);
      res.status(500).json({ error: "Failed to score answer" });
    }
  });

  app.get("/api/badges", async (_req: Request, res: Response) => {
    const allBadges = await storage.getAllBadges();
    res.json(allBadges);
  });

  app.get(
    "/api/offline/questions/:role/:difficulty",
    async (req: Request, res: Response) => {
      const { role, difficulty } = req.params;
      const pack = await storage.getOfflineQuestionPack(role, difficulty);

      if (pack) {
        return res.json(pack);
      }

      const questions = roleQuestionBank[role] || roleQuestionBank.default;
      const questionsData = questions.map((text, i) => ({
        id: `offline-${role}-${difficulty}-${i}`,
        text,
        role,
        difficulty,
      }));

      const newPack = await storage.upsertOfflineQuestionPack(
        role,
        difficulty,
        questionsData,
      );
      res.json(newPack);
    },
  );

  app.post("/api/evaluate", async (req: Request, res: Response) => {
    try {
      const schema = z.object({
        question: z.string(),
        answer: z.string(),
        type: z.string(),
        role: z.string(),
      });
      const { question, answer, type, role } = schema.parse(req.body);

      if (!role) {
        return res.status(400).json({ error: "Role is required" });
      }

      if (!openai) {
        return res.json({
          score: 0,
          feedback: "Mock feedback: Evaluation unavailable without API key.",
          strengths: "None",
          improvements: "Setup API key.",
        });
      }

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        max_completion_tokens: 512,
        messages: [
          {
            role: "system",
            content: `Evaluate this ${type} interview answer for ${role}. Score 0-100. Keep feedback under 2 lines.
Return JSON: {"score":number,"feedback":"short explanation","strengths":"brief","improvements":"brief"}`,
          },
          {
            role: "user",
            content: `Q: ${question}\nA: ${answer}`,
          },
        ],
        response_format: { type: "json_object" },
      });

      const content = completion.choices[0].message.content || "{}";
      let result;
      try {
        result = JSON.parse(content);
      } catch (parseError) {
        return res.json({
          score: 0,
          feedback: "Evaluation parsing error.",
          strengths: "None",
          improvements: "System could not evaluate properly.",
        });
      }

      // Keyword extraction improvement: Extract 3-5 key professional keywords from the answer
      // Using a simple regex-based approach or word frequency if OpenAI is used for scoring
      const answerWords = answer.toLowerCase().match(/\b(\w{4,})\b/g) || [];
      const commonStopWords = new Set([
        "about",
        "after",
        "again",
        "could",
        "would",
        "should",
        "their",
        "there",
        "these",
        "those",
        "which",
        "while",
        "where",
      ]);
      const filteredWords = answerWords.filter((w) => !commonStopWords.has(w));
      const wordCounts: Record<string, number> = {};
      filteredWords.forEach((w) => (wordCounts[w] = (wordCounts[w] || 0) + 1));
      const extractedKeywords = Object.entries(wordCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map((entry) => entry[0]);

      res.json({
        score: typeof result.score === "number" ? result.score : 0,
        relevanceScore: typeof result.score === "number" ? result.score : 0,
        fluencyScore: typeof result.score === "number" ? result.score : 0,
        feedback: result.feedback || "",
        keywords: result.keywords || [],
      });
    } catch (error) {
      console.error("Evaluation error:", error);
      res.status(500).json({ error: "Failed to evaluate answer" });
    }
  });

  app.post("/api/interview/save", async (req: Request, res: Response) => {
    try {
      const sessionData = req.body;
      const session = new InterviewSession(sessionData);
      await session.save();
      res.json({ success: true, id: session._id });
    } catch (error) {
      console.error("Save error:", error);
      res.status(500).json({ error: "Failed to save session" });
    }
  });

  app.post(
    "/api/analyze-resume",
    resumeUpload.single("resume"),
    async (req: Request, res: Response) => {
      try {
        if (!req.file) {
          return res.status(400).json({ error: "No file uploaded" });
        }

        if (!openai) {
          return res.status(500).json({ error: "OpenAI not configured" });
        }

        const base64Image = req.file.buffer.toString("base64");

        const response = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          max_completion_tokens: 2048,
          messages: [
            {
              role: "system",
              content:
                'You are a professional resume reviewer.\n\nAnalyze the uploaded resume carefully.\n\nEvaluate:\n- Overall quality\n- Formatting\n- Clarity\n- Technical skills relevance\n- Experience description strength\n- Grammar and presentation\n\nReturn ONLY valid JSON in this format:\n\n{\n  "overallScore": number (0-100),\n  "strengths": string,\n  "weaknesses": string,\n  "improvements": string,\n  "formattingSuggestions": string\n}',
            },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Analyze this resume and provide structured feedback.",
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:${req.file.mimetype};base64,${base64Image}`,
                  },
                },
              ],
            },
          ],
          response_format: { type: "json_object" },
        });

        const content = response.choices[0].message.content || "{}";
        res.json(JSON.parse(content));
      } catch (error) {
        console.error("Resume analysis error:", error);
        res.status(500).json({ error: "Failed to analyze resume" });
      }
    },
  );

  return httpServer;
}

async function initializeBadges() {
  const existingBadges = await storage.getAllBadges();
  if (existingBadges.length === 0) {
    for (const badge of defaultBadges) {
      await storage.createBadge(badge);
    }
  }
}

async function checkAndUnlockBadges(
  userId: string,
  stats: {
    overallScore: number;
    fluencyScore: number;
    confidenceScore: number;
    sessionCount: number;
    streak: number;
  },
) {
  const userBadges = await storage.getUserBadges(userId);
  const unlockedIds = new Set(userBadges.map((ub) => ub.badgeId));

  const badgesToUnlock: string[] = [];

  if (stats.sessionCount >= 1 && !unlockedIds.has("first-interview")) {
    badgesToUnlock.push("first-interview");
  }
  if (stats.fluencyScore >= 80 && !unlockedIds.has("clear-communicator")) {
    badgesToUnlock.push("clear-communicator");
  }
  if (stats.confidenceScore >= 85 && !unlockedIds.has("confident-speaker")) {
    badgesToUnlock.push("confident-speaker");
  }
  if (stats.streak >= 7 && !unlockedIds.has("streak-master")) {
    badgesToUnlock.push("streak-master");
  }
  if (stats.overallScore >= 95 && !unlockedIds.has("perfectionist")) {
    badgesToUnlock.push("perfectionist");
  }

  for (const badgeId of badgesToUnlock) {
    await storage.unlockBadge(userId, badgeId);
  }
}
