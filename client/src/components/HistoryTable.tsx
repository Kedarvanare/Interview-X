import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ChevronRight, Calendar, Clock, TrendingUp, TrendingDown } from "lucide-react";
import type { SessionResult } from "@/store/interviewStore";

interface HistoryTableProps {
  sessions: SessionResult[];
  onViewReport: (sessionId: string) => void;
}

export default function HistoryTable({ sessions, onViewReport }: HistoryTableProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 dark:text-green-400";
    if (score >= 60) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return "[&>div]:bg-green-500";
    if (score >= 60) return "[&>div]:bg-yellow-500";
    return "[&>div]:bg-red-500";
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (sessions.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">No interview sessions yet. Start practicing!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {sessions.map((session, index) => {
        const prevSession = sessions[index + 1];
        const scoreDiff = prevSession ? session.overallScore - prevSession.overallScore : 0;

        return (
          <Card
            key={session.id}
            className="hover-elevate cursor-pointer"
            onClick={() => onViewReport(session.id)}
            data-testid={`card-session-${session.id}`}
          >
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <h3 className="font-semibold truncate">{session.role}</h3>
                    <Badge variant="outline" className="capitalize">
                      {session.difficulty}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {formatDate(session.date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatDuration(session.duration)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-32">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-muted-foreground">Score</span>
                      <div className="flex items-center gap-1">
                        <span className={`font-display font-bold ${getScoreColor(session.overallScore)}`}>
                          {session.overallScore}
                        </span>
                        {scoreDiff !== 0 && (
                          <span className={`text-xs flex items-center ${scoreDiff > 0 ? "text-green-500" : "text-red-500"}`}>
                            {scoreDiff > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {Math.abs(scoreDiff)}
                          </span>
                        )}
                      </div>
                    </div>
                    <Progress
                      value={session.overallScore}
                      className={`h-2 ${getProgressColor(session.overallScore)}`}
                    />
                  </div>

                  <Button size="icon" variant="ghost" data-testid={`button-view-${session.id}`}>
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
