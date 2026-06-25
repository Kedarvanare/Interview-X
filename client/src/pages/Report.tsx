import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ScoreCard from "@/components/ScoreCard";
import LevelIndicator from "@/components/LevelIndicator";
import { useInterviewStore } from "@/store/interviewStore";
import { ArrowLeft, RotateCcw, Share2, History, Zap, Trophy, PenLine, Calculator, Code, MessageSquare } from "lucide-react";
import { Progress } from "@/components/ui/progress";

const typeConfig: Record<string, { icon: typeof PenLine; label: string; color: string }> = {
  written: { icon: PenLine, label: "Written", color: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
  solving: { icon: Calculator, label: "Problem Solving", color: "bg-purple-500/10 text-purple-600 dark:text-purple-400" },
  coding: { icon: Code, label: "Coding", color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  spoken: { icon: MessageSquare, label: "Spoken", color: "bg-orange-500/10 text-orange-600 dark:text-orange-400" },
};

function getScoreColor(score: number) {
  if (score >= 80) return "text-green-600 dark:text-green-400";
  if (score >= 60) return "text-yellow-600 dark:text-yellow-400";
  if (score >= 40) return "text-orange-600 dark:text-orange-400";
  return "text-red-600 dark:text-red-400";
}

export default function Report() {
  const { xp, level, sessionResults, badges } = useInterviewStore();

  const latestSession = sessionResults[0] || {
    id: "demo",
    date: new Date().toISOString(),
    role: "Backend Developer",
    difficulty: "intermediate",
    overallScore: 0,
    relevanceScore: 0,
    fluencyScore: 0,
    confidenceScore: 0,
    engagementScore: 0,
    keywords: [],
    suggestions: [],
    duration: 0,
    questions: [],
  };

  const xpEarned = Math.round(latestSession.overallScore * 1.5);
  const unlockedBadges = badges.filter((b) => b.unlocked).slice(0, 3);

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Link href="/interview">
            <Button variant="ghost" data-testid="button-back-interview">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Interview
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{latestSession.role}</Badge>
            <Badge variant="outline" className="capitalize">
              {latestSession.difficulty}
            </Badge>
          </div>
        </div>

        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold mb-2">Interview Report</h1>
          <p className="text-muted-foreground">
            Here's how you performed in your interview practice session
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 space-y-8">
            <ScoreCard
              overallScore={latestSession.overallScore}
              relevanceScore={latestSession.relevanceScore}
              fluencyScore={latestSession.fluencyScore}
              confidenceScore={latestSession.confidenceScore}
              engagementScore={latestSession.engagementScore}
              keywords={latestSession.keywords}
              suggestions={latestSession.suggestions}
            />

            {latestSession.questions && latestSession.questions.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold" data-testid="text-question-breakdown">
                  Question Breakdown
                </h2>
                {latestSession.questions.map((q, i) => {
                  const qType = typeConfig[q.type] || typeConfig.written;
                  const TypeIcon = qType.icon;
                  return (
                    <Card key={i} data-testid={`card-question-${i}`}>
                      <CardHeader className="pb-2">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <CardTitle className="text-base">Q{i + 1}</CardTitle>
                            <Badge className={qType.color}>
                              <TypeIcon className="w-3 h-3 mr-1" />
                              {qType.label}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-2xl font-bold ${getScoreColor(q.score)}`} data-testid={`text-score-${i}`}>
                              {q.score}
                            </span>
                            <span className="text-sm text-muted-foreground">/100</span>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-sm font-medium" data-testid={`text-question-text-${i}`}>{q.question}</p>

                        <div className="w-full">
                          <Progress value={q.score} className={`h-2 ${q.score < 40 ? "[&>div]:bg-red-500" : q.score < 70 ? "[&>div]:bg-yellow-500" : ""}`} />
                        </div>

                        {q.userAnswer && (
                          <div>
                            <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Your Answer</p>
                            <p className="text-sm italic bg-muted/50 p-3 rounded-md" data-testid={`text-user-answer-${i}`}>
                              "{q.userAnswer.length > 200 ? q.userAnswer.substring(0, 200) + "..." : q.userAnswer}"
                            </p>
                          </div>
                        )}

                        {q.feedback && (
                          <div>
                            <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Feedback</p>
                            <p className="text-sm" data-testid={`text-feedback-${i}`}>{q.feedback}</p>
                          </div>
                        )}

                        {q.strengths && (
                          <div>
                            <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Strengths</p>
                            <p className="text-sm text-green-700 dark:text-green-400">{q.strengths}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}

                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="p-6 text-center">
                    <p className="text-sm text-muted-foreground mb-1">Overall Score</p>
                    <p className={`text-4xl font-bold ${getScoreColor(latestSession.overallScore)}`} data-testid="text-overall-score">
                      {latestSession.overallScore}%
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <Zap className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">XP Earned</p>
                    <p className="font-display text-2xl font-bold text-primary">+{xpEarned}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <LevelIndicator level={level} xp={xp} />

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Trophy className="w-4 h-4" />
                  Your Badges
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {unlockedBadges.map((badge) => (
                    <Badge key={badge.id} variant="secondary">
                      {badge.name}
                    </Badge>
                  ))}
                  {unlockedBadges.length === 0 && (
                    <p className="text-sm text-muted-foreground">Keep practicing to earn badges!</p>
                  )}
                </div>
                <Link href="/history">
                  <Button variant="ghost" className="px-0 mt-2 text-primary" size="sm">
                    View all badges
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/interview">
                <Button size="lg" data-testid="button-practice-again">
                  <RotateCcw className="w-5 h-5 mr-2" />
                  Practice Again
                </Button>
              </Link>
              <Button size="lg" variant="outline" data-testid="button-share-result">
                <Share2 className="w-5 h-5 mr-2" />
                Share Result
              </Button>
              <Link href="/history">
                <Button size="lg" variant="outline" data-testid="button-view-history">
                  <History className="w-5 h-5 mr-2" />
                  View History
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
