import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Clock, SkipForward, Send, Mic, MicOff, Code, PenLine, Calculator, MessageSquare } from "lucide-react";

interface QuestionCardProps {
  questionNumber: number;
  totalQuestions: number;
  question: string;
  questionType: string;
  role: string;
  difficulty: string;
  isRecording: boolean;
  showTimer?: boolean;
  timeLimit?: number;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onSkip: () => void;
  onSubmitText: (text: string) => void;
  onSubmitSpeech: () => void;
}

export default function QuestionCard({
  questionNumber,
  totalQuestions,
  question,
  questionType,
  role,
  difficulty,
  isRecording,
  showTimer = true,
  timeLimit = 120,
  onStartRecording,
  onStopRecording,
  onSkip,
  onSubmitText,
  onSubmitSpeech,
}: QuestionCardProps) {
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [textAnswer, setTextAnswer] = useState("");
  const [isAnswering, setIsAnswering] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if ((isRecording || isAnswering) && showTimer) {
      interval = setInterval(() => {
        setTimeElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording, isAnswering, showTimer]);

  useEffect(() => {
    setTimeElapsed(0);
    setTextAnswer("");
    setIsAnswering(false);
  }, [questionNumber]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const progressPercentage = Math.min((timeElapsed / timeLimit) * 100, 100);

  const difficultyColors: Record<string, string> = {
    beginner: "bg-green-500/10 text-green-600 dark:text-green-400",
    easy: "bg-green-500/10 text-green-600 dark:text-green-400",
    intermediate: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
    medium: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
    advanced: "bg-red-500/10 text-red-600 dark:text-red-400",
    hard: "bg-red-500/10 text-red-600 dark:text-red-400",
  };

  const typeConfig: Record<string, { icon: typeof PenLine; label: string; color: string }> = {
    written: { icon: PenLine, label: "Written", color: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
    solving: { icon: Calculator, label: "Problem Solving", color: "bg-purple-500/10 text-purple-600 dark:text-purple-400" },
    coding: { icon: Code, label: "Coding", color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
    spoken: { icon: MessageSquare, label: "Spoken", color: "bg-orange-500/10 text-orange-600 dark:text-orange-400" },
  };

  const currentType = typeConfig[questionType] || typeConfig.written;
  const TypeIcon = currentType.icon;

  const handleStartTyping = () => {
    setIsAnswering(true);
    setTimeout(() => textareaRef.current?.focus(), 100);
  };

  const handleSubmitTextAnswer = () => {
    if (textAnswer.trim()) {
      setIsAnswering(false);
      onSubmitText(textAnswer.trim());
    }
  };

  const renderAnswerInput = () => {
    if (questionType === "spoken") {
      return (
        <div className="flex flex-wrap items-center gap-3">
          {!isRecording ? (
            <Button
              size="lg"
              onClick={onStartRecording}
              className="flex-1 sm:flex-none"
              data-testid="button-start-recording"
            >
              <Mic className="w-5 h-5 mr-2" />
              Start Speaking
            </Button>
          ) : (
            <Button
              size="lg"
              variant="destructive"
              onClick={onStopRecording}
              className="flex-1 sm:flex-none animate-pulse"
              data-testid="button-stop-recording"
            >
              <MicOff className="w-5 h-5 mr-2" />
              Stop Recording
            </Button>
          )}
          <Button
            size="lg"
            variant="outline"
            onClick={onSubmitSpeech}
            disabled={!isRecording && timeElapsed === 0}
            data-testid="button-submit-answer"
          >
            <Send className="w-5 h-5 mr-2" />
            Submit Answer
          </Button>
        </div>
      );
    }

    if (questionType === "coding") {
      return (
        <div className="space-y-3">
          {!isAnswering ? (
            <Button size="lg" onClick={handleStartTyping} data-testid="button-start-coding">
              <Code className="w-5 h-5 mr-2" />
              Start Coding
            </Button>
          ) : (
            <>
              <Textarea
                ref={textareaRef}
                value={textAnswer}
                onChange={(e) => setTextAnswer(e.target.value)}
                placeholder="Write your code here..."
                className="min-h-[200px] font-mono text-sm bg-zinc-950 text-green-400 dark:bg-zinc-950 dark:text-green-400 border-zinc-700 placeholder:text-zinc-500"
                data-testid="input-code-answer"
              />
              <Button
                size="lg"
                onClick={handleSubmitTextAnswer}
                disabled={!textAnswer.trim()}
                data-testid="button-submit-answer"
              >
                <Send className="w-5 h-5 mr-2" />
                Submit Code
              </Button>
            </>
          )}
        </div>
      );
    }

    if (questionType === "solving") {
      return (
        <div className="space-y-3">
          {!isAnswering ? (
            <Button size="lg" onClick={handleStartTyping} data-testid="button-start-solving">
              <Calculator className="w-5 h-5 mr-2" />
              Start Solving
            </Button>
          ) : (
            <>
              <Textarea
                ref={textareaRef}
                value={textAnswer}
                onChange={(e) => setTextAnswer(e.target.value)}
                placeholder="Write your solution..."
                className="min-h-[120px]"
                data-testid="input-solving-answer"
              />
              <Button
                size="lg"
                onClick={handleSubmitTextAnswer}
                disabled={!textAnswer.trim()}
                data-testid="button-submit-answer"
              >
                <Send className="w-5 h-5 mr-2" />
                Submit Solution
              </Button>
            </>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {!isAnswering ? (
          <Button size="lg" onClick={handleStartTyping} data-testid="button-start-writing">
            <PenLine className="w-5 h-5 mr-2" />
            Start Writing
          </Button>
        ) : (
          <>
            <Textarea
              ref={textareaRef}
              value={textAnswer}
              onChange={(e) => setTextAnswer(e.target.value)}
              placeholder="Type your answer here..."
              className="min-h-[120px]"
              data-testid="input-written-answer"
            />
            <Button
              size="lg"
              onClick={handleSubmitTextAnswer}
              disabled={!textAnswer.trim()}
              data-testid="button-submit-answer"
            >
              <Send className="w-5 h-5 mr-2" />
              Submit Answer
            </Button>
          </>
        )}
      </div>
    );
  };

  return (
    <Card className="w-full">
      <CardContent className="p-8">
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <Badge variant="outline" className="font-display">
            Question {questionNumber}/{totalQuestions}
          </Badge>
          <Badge variant="secondary">{role}</Badge>
          <Badge className={difficultyColors[difficulty] || ""}>
            {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
          </Badge>
          <Badge className={currentType.color}>
            <TypeIcon className="w-3 h-3 mr-1" />
            {currentType.label}
          </Badge>
        </div>

        <h2
          className="text-xl sm:text-2xl font-semibold leading-relaxed mb-8"
          data-testid="text-question"
        >
          {question}
        </h2>

        {showTimer && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span className="text-sm">Time</span>
              </div>
              <span className="font-mono text-sm font-medium" data-testid="text-timer">
                {formatTime(timeElapsed)} / {formatTime(timeLimit)}
              </span>
            </div>
            <Progress
              value={progressPercentage}
              className={`h-2 ${progressPercentage > 80 ? "[&>div]:bg-red-500" : ""}`}
            />
          </div>
        )}

        {renderAnswerInput()}

        <div className="mt-4">
          <Button
            size="lg"
            variant="ghost"
            onClick={onSkip}
            data-testid="button-skip-question"
          >
            <SkipForward className="w-5 h-5 mr-2" />
            Skip
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
