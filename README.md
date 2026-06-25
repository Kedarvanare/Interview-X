# 🎯 Interview-X — AI-Powered Interview Practice Platform

![Interview-X Banner](./attached_assets/generated_images/interview_practice_hero_image.png)

> Practice interviews with AI, get real-time feedback, and land your dream job.

---

## 🚀 Features

- 🤖 **AI-Generated Questions** — Role-specific questions powered by GPT, tailored to difficulty level
- 🎥 **Video & Audio Analysis** — Real-time facial expression and fluency scoring during your interview
- 🏢 **Company-Specific Mock Mode** — Practice for Google, Amazon, Microsoft, TCS, Infosys interviews
- 📊 **Detailed Score Reports** — Scored across relevance, fluency, confidence, and engagement
- 🎮 **Gamification** — XP, levels, streaks, and badges to keep you motivated
- 📈 **Interview History** — Score trend charts and performance analytics
- 🔐 **Auth System** — Register/login with admin panel support
- ⚡ **Adaptive Difficulty** — Automatically adjusts question difficulty based on your past performance
- 📴 **Offline Support** — Question packs cached for offline use

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + TypeScript, Tailwind CSS, shadcn/ui |
| **Backend** | Node.js + Express + TypeScript |
| **Database** | PostgreSQL + Drizzle ORM |
| **AI** | OpenAI GPT (question gen, evaluation, transcription, resume analysis) |
| **State** | Zustand + TanStack Query |
| **Auth** | Passport.js + bcrypt + express-session |
| **Build** | Vite + esbuild |

---

## 📁 Project Structure

```
Interview-X/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route-level pages
│   │   ├── hooks/          # Custom React hooks
│   │   ├── store/          # Zustand state management
│   │   └── lib/            # Utilities & query client
├── server/                 # Express backend
│   ├── routes.ts           # All API endpoints
│   ├── models/             # MongoDB/Postgres models
│   ├── middleware/         # Auth middleware
│   └── utils/              # Resume parser, helpers
├── shared/                 # Shared types & schema
│   ├── schema.ts           # Drizzle ORM schema
│   └── models/             # Shared model types
└── public/                 # Static assets & offline packs
```

---

## ⚙️ Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database
- OpenAI API key

### Installation

```bash
# Clone the repo
git clone https://github.com/Kedarvanare/Interview-X.git
cd Interview-X

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Add your DATABASE_URL and OPENAI_API_KEY

# Run database migrations
npm run db:push

# Start development server
npm run dev
```

---

## 🔑 Environment Variables

```env
DATABASE_URL=postgresql://...
OPENAI_API_KEY=sk-...
SESSION_SECRET=your-secret-key
```

---

## 📸 Screenshots

| Landing Page | Interview Mode | Score Report |
|---|---|---|
| Role selection, difficulty, company mode | Live Q&A with camera feed | Detailed breakdown + badge rewards |

---

## 🧠 AI Integration

- **Question Generation** — GPT generates 5 tailored questions per session in one API call
- **Answer Evaluation** — Each response is scored on relevance, fluency, confidence & engagement
- **Resume Analysis** — GPT-4o-mini vision reads uploaded resumes and generates personalized questions
- **Speech Transcription** — GPT-4o-mini-transcribe converts audio responses to text

---

## 🏆 Gamification System

- **XP & Levels** — Earn XP for every completed session
- **Streaks** — Daily practice streaks tracked and rewarded
- **Badges** — Unlock achievements based on milestones
- **Adaptive Difficulty** — System auto-adjusts based on your score history

---

## 👤 Author

**Kedar Vanare**  
[GitHub](https://github.com/Kedarvanare)

---

## 📄 License

MIT License — feel free to use, fork, and build on this project.
