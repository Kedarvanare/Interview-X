import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["user", "admin"], default: "user" },
  createdAt: { type: Date, default: Date.now }
});

export const User = mongoose.model("User", UserSchema);

const InterviewSessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  roleSelected: { type: String, required: true },
  difficulty: { type: String, required: true },
  questions: [{
    questionText: String,
    type: { type: String, enum: ["spoken", "typed", "problem-solving"] },
    answer: String,
    aiScore: Number,
    aiFeedback: String
  }],
  overallScore: Number,
  createdAt: { type: Date, default: Date.now }
});

export const InterviewSession = mongoose.model("InterviewSession", InterviewSessionSchema);
