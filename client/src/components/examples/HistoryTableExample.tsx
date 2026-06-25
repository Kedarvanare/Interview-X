import HistoryTable from "../HistoryTable";

// todo: remove mock functionality
const mockSessions = [
  {
    id: "session-1",
    date: "2024-12-10",
    role: "Backend Developer",
    difficulty: "intermediate",
    overallScore: 78,
    relevanceScore: 82,
    fluencyScore: 75,
    confidenceScore: 80,
    engagementScore: 74,
    keywords: ["API", "scalability"],
    suggestions: ["More examples"],
    duration: 420,
  },
  {
    id: "session-2",
    date: "2024-12-08",
    role: "Product Manager",
    difficulty: "advanced",
    overallScore: 85,
    relevanceScore: 88,
    fluencyScore: 82,
    confidenceScore: 86,
    engagementScore: 84,
    keywords: ["roadmap", "stakeholders"],
    suggestions: ["Add data points"],
    duration: 540,
  },
];

export default function HistoryTableExample() {
  return (
    <div className="max-w-2xl">
      <HistoryTable
        sessions={mockSessions}
        onViewReport={(id) => console.log("View report:", id)}
      />
    </div>
  );
}
