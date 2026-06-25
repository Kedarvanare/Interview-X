import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, Lightbulb, Tag } from "lucide-react";

interface ScoreCardProps {
  overallScore: number;
  relevanceScore: number;
  fluencyScore: number;
  confidenceScore: number;
  engagementScore: number;
  keywords: string[];
  suggestions: string[];
}

export default function ScoreCard({
  overallScore,
  relevanceScore,
  fluencyScore,
  confidenceScore,
  engagementScore,
  keywords,
  suggestions,
}: ScoreCardProps) {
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

  const metrics = [
    { label: "Relevance", value: relevanceScore, description: "How well your answer addressed the question" },
    { label: "Fluency", value: fluencyScore, description: "Clarity and flow of speech" },
    { label: "Confidence", value: confidenceScore, description: "Non-verbal confidence indicators" },
    { label: "Engagement", value: engagementScore, description: "Eye contact and attentiveness" },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-8">
          <div className="flex flex-col items-center text-center">
            <div className="relative w-36 h-36 mb-4">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-muted"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeDasharray={`${overallScore * 2.83} 283`}
                  strokeLinecap="round"
                  className={getScoreColor(overallScore)}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  className={`font-display text-4xl font-bold ${getScoreColor(overallScore)}`}
                  data-testid="text-overall-score"
                >
                  {overallScore}
                </span>
                <span className="text-sm text-muted-foreground">out of 100</span>
              </div>
            </div>

            <h2 className="font-display text-2xl font-semibold mb-2">
              {overallScore >= 80 ? "Excellent Performance!" : overallScore >= 60 ? "Good Effort!" : "Keep Practicing!"}
            </h2>
            <p className="text-muted-foreground">
              {overallScore >= 80
                ? "You demonstrated strong interview skills."
                : overallScore >= 60
                  ? "You're on the right track with room to improve."
                  : "Focus on the suggestions below to improve."}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {metrics.map((metric) => (
          <Card key={metric.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">{metric.label}</span>
                <div className="flex items-center gap-1">
                  <span className={`font-display font-bold ${getScoreColor(metric.value)}`}>
                    {metric.value}
                  </span>
                  {metric.value >= 75 ? (
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-500" />
                  )}
                </div>
              </div>
              <Progress value={metric.value} className={`h-2 ${getProgressColor(metric.value)}`} />
              <p className="text-xs text-muted-foreground mt-2">{metric.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Tag className="w-5 h-5" />
            Keywords Detected
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {keywords.map((keyword, index) => (
              <Badge key={index} variant="secondary">
                {keyword}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Lightbulb className="w-5 h-5" />
            Suggestions for Improvement
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {suggestions.map((suggestion, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                  {index + 1}
                </span>
                <span className="text-muted-foreground">{suggestion}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
