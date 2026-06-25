import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import HistoryTable from "@/components/HistoryTable";
import ProgressBadge from "@/components/ProgressBadge";
import LevelIndicator from "@/components/LevelIndicator";
import { useInterviewStore } from "@/store/interviewStore";
import { TrendingUp, Target, Flame, Trophy, BarChart3, Calendar, ArrowDown, ArrowUp } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface PerformanceData {
  totalSessions: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
}

interface ServerSession {
  sessionId: string;
  role: string;
  overallScore: number | null;
  createdAt: string;
}

export default function History() {
  const [, setLocation] = useLocation();
  const { sessionResults, badges, xp, level, streak } = useInterviewStore();
  const [roleFilter, setRoleFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [performanceData, setPerformanceData] = useState<PerformanceData | null>(null);
  const [serverSessions, setServerSessions] = useState<ServerSession[]>([]);

  const userId = typeof window !== "undefined" ? localStorage.getItem("userId") : null;

  useEffect(() => {
    if (!userId) return;

    fetch("/api/interview/history", {
      headers: { "x-user-id": userId },
    })
      .then((res) => res.ok ? res.json() : [])
      .then((data) => setServerSessions(data))
      .catch(() => {});

    fetch("/api/interview/performance", {
      headers: { "x-user-id": userId },
    })
      .then((res) => res.ok ? res.json() : null)
      .then((data) => setPerformanceData(data))
      .catch(() => {});
  }, [userId]);

  const mergedSessions = (() => {
    const localIds = new Set(sessionResults.map(s => s.id));
    const fromServer = serverSessions
      .filter(s => !localIds.has(s.sessionId) && s.overallScore !== null)
      .map(s => ({
        id: s.sessionId,
        date: s.createdAt,
        role: s.role || "General",
        difficulty: "intermediate" as string,
        overallScore: Math.round(s.overallScore || 0),
        relevanceScore: 0,
        fluencyScore: 0,
        confidenceScore: 0,
        engagementScore: 0,
        keywords: [] as string[],
        suggestions: [] as string[],
        duration: 0,
      }));
    return [...sessionResults, ...fromServer];
  })();

  const filteredSessions = mergedSessions
    .filter((s) => roleFilter === "all" || (s.role || "").toLowerCase().includes(roleFilter))
    .sort((a, b) => {
      if (sortBy === "date") {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
      return b.overallScore - a.overallScore;
    });

  const scoredSessions = mergedSessions.filter(s => s.overallScore > 0);

  const avgScore = scoredSessions.length > 0
    ? Math.round(scoredSessions.reduce((sum, s) => sum + s.overallScore, 0) / scoredSessions.length)
    : performanceData?.averageScore || 0;

  const bestScore = scoredSessions.length > 0
    ? Math.max(...scoredSessions.map((s) => s.overallScore))
    : performanceData?.highestScore || 0;

  const lowestScore = scoredSessions.length > 0
    ? Math.min(...scoredSessions.map((s) => s.overallScore))
    : performanceData?.lowestScore || 0;

  const totalSessions = mergedSessions.length || performanceData?.totalSessions || 0;

  const uniqueRoles = Array.from(new Set(mergedSessions.map((s) => s.role || "General"))).filter(Boolean);

  const handleViewReport = (sessionId: string) => {
    setLocation("/report");
  };

  const chartData = [...mergedSessions]
    .filter(s => s.overallScore > 0)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((s) => ({
      date: new Date(s.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      score: s.overallScore,
    }));

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold mb-2">Your Progress</h1>
          <p className="text-muted-foreground">
            Track your interview practice history and achievements
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <Target className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Sessions</p>
                  <p className="font-display text-2xl font-bold" data-testid="text-total-sessions">
                    {totalSessions}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500/10 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Avg Score</p>
                  <p className="font-display text-2xl font-bold" data-testid="text-avg-score">
                    {avgScore}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-500/10 rounded-full flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Best Score</p>
                  <p className="font-display text-2xl font-bold" data-testid="text-best-score">
                    {bestScore}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-500/10 rounded-full flex items-center justify-center">
                  <Flame className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Current Streak</p>
                  <p className="font-display text-2xl font-bold" data-testid="text-streak">
                    {streak} days
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mb-6">
          <Button
            variant={showAnalytics ? "secondary" : "outline"}
            onClick={() => setShowAnalytics(!showAnalytics)}
            data-testid="button-toggle-analytics"
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            {showAnalytics ? "Hide" : "View"} Performance Analytics
          </Button>
        </div>

        {showAnalytics && (
          <div className="mb-8 space-y-6">
            <div className="grid sm:grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <ArrowUp className="w-8 h-8 text-green-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Highest Score</p>
                    <p className="font-display text-2xl font-bold" data-testid="text-highest-score">{bestScore}%</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <ArrowDown className="w-8 h-8 text-red-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Lowest Score</p>
                    <p className="font-display text-2xl font-bold" data-testid="text-lowest-score">{lowestScore}%</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {chartData.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Score Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64" data-testid="chart-score-trend">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                        <Tooltip
                          contentStyle={{
                            borderRadius: "8px",
                            border: "1px solid hsl(var(--border))",
                            backgroundColor: "hsl(var(--card))",
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="score"
                          stroke="hsl(var(--primary))"
                          strokeWidth={2}
                          dot={{ r: 4, fill: "hsl(var(--primary))" }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                  Complete some interview sessions to see your score trend chart.
                </CardContent>
              </Card>
            )}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="pb-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Session History
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                      <SelectTrigger className="w-[140px]" data-testid="select-role-filter">
                        <SelectValue placeholder="Filter by role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Roles</SelectItem>
                        {uniqueRoles.map((role) => (
                          <SelectItem key={role} value={(role || "general").toLowerCase()}>
                            {role}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="w-[120px]" data-testid="select-sort">
                        <SelectValue placeholder="Sort by" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="date">By Date</SelectItem>
                        <SelectItem value="score">By Score</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <HistoryTable sessions={filteredSessions} onViewReport={handleViewReport} />
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <LevelIndicator level={level} xp={xp} />

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Trophy className="w-5 h-5" />
                  Badges
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {badges.slice(0, 6).map((badge) => (
                    <ProgressBadge key={badge.id} {...badge} />
                  ))}
                </div>
                {badges.length > 6 && (
                  <Button variant="ghost" className="w-full mt-4 text-primary">
                    View all {badges.length} badges
                  </Button>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <BarChart3 className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="font-semibold mb-2">Keep Practicing!</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  The more you practice, the better you'll perform in real interviews.
                </p>
                <Link href="/interview">
                  <Button data-testid="button-start-new-session">Start New Session</Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
