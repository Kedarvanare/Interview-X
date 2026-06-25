import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import CameraFeed from "@/components/CameraFeed";
import QuestionCard from "@/components/QuestionCard";
import RoleSelector from "@/components/RoleSelector";
import ConsentModal from "@/components/ConsentModal";
import LevelIndicator from "@/components/LevelIndicator";
import {
  useInterviewStore,
  type InterviewQuestion,
} from "@/store/interviewStore";
import {
  ArrowLeft,
  Wifi,
  WifiOff,
  BarChart3,
  Clock,
  Target,
  Loader2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type InterviewPhase = "select" | "consent" | "practice" | "complete";

export default function Interview() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [phase, setPhase] = useState<InterviewPhase>("select");
  const [expressionData, setExpressionData] = useState({
    confidence: 0,
    engagement: 0,
  });
  const [sessionStats, setSessionStats] = useState({
    questionsAnswered: 0,
    totalTime: 0,
  });
  const [answerStartTime, setAnswerStartTime] = useState<number | null>(null);
  const [interviewMode, setInterviewMode] = useState<"standard" | "company">(
    "standard",
  );
  const [selectedCompany, setSelectedCompany] = useState("");
  const [adaptiveDifficulty, setAdaptiveDifficulty] = useState<string | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const {
    user,
    currentRole,
    currentDifficulty,
    currentQuestionIndex,
    currentSessionId,
    questions,
    isRecording,
    xp,
    level,
    isOnline,
    expressionData: storedExpressionData,
    setRole,
    setDifficulty,
    setQuestions,
    setCurrentSessionId,
    nextQuestion,
    startRecording,
    stopRecording,
    addExpressionData,
    resetExpressionData,
    addSessionResult,
    addXp,
    reset,
  } = useInterviewStore();

  useEffect(() => {
    const handleOnlineStatus = () => {
      useInterviewStore.getState().setOnlineStatus(navigator.onLine);
    };
    window.addEventListener("online", handleOnlineStatus);
    window.addEventListener("offline", handleOnlineStatus);
    handleOnlineStatus();
    return () => {
      window.removeEventListener("online", handleOnlineStatus);
      window.removeEventListener("offline", handleOnlineStatus);
    };
  }, []);

  const loadOfflineQuestions = async (
    role: string,
    difficulty: string,
  ): Promise<InterviewQuestion[]> => {
    try {
      const response = await fetch("/offline/question_packs.json");
      const data = await response.json();
      const roleKey = role in data.packs ? role : "default";
      const questions =
        data.packs[roleKey]?.[difficulty] || data.packs.default.intermediate;
      return questions.map((text: string, i: number) => ({
        id: `offline-${role}-${difficulty}-${i}`,
        text,
        type: "spoken",
        role,
        difficulty,
      }));
    } catch {
      return [
        {
          id: "fallback-1",
          text: "Tell me about yourself.",
          type: "spoken",
          role,
          difficulty,
        },
        {
          id: "fallback-2",
          text: "What are your greatest strengths?",
          type: "spoken",
          role,
          difficulty,
        },
        {
          id: "fallback-3",
          text: "Describe a challenging project you worked on.",
          type: "spoken",
          role,
          difficulty,
        },
        {
          id: "fallback-4",
          text: "How do you handle pressure?",
          type: "spoken",
          role,
          difficulty,
        },
        {
          id: "fallback-5",
          text: "Why are you interested in this position?",
          type: "spoken",
          role,
          difficulty,
        },
      ];
    }
  };

  const generateQuestionsMutation = useMutation({
    mutationFn: async (params: {
      role: string;
      difficulty: string;
      count: number;
      interviewMode?: string;
      company?: string;
    }) => {
      if (!isOnline) {
        return loadOfflineQuestions(params.role, params.difficulty);
      }
      const res = await apiRequest("POST", "/api/generate-questions", {
        role: params.role,
        difficulty: params.difficulty,
        mode: "online",
        interviewMode: params.interviewMode || "standard",
        company: params.company,
      });
      const data = await res.json();
      return (data.questions || []).map((q: any, i: number) => ({
        id: String(i + 1),
        text: q.question || q.text || "",
        type: q.type || "written",
        role: params.role,
        difficulty: params.difficulty,
      }));
    },
    onSuccess: (questions: InterviewQuestion[]) => {
      setQuestions(questions);
    },
    onError: async () => {
      toast({
        title: "Using offline questions",
        description: "Couldn't reach server. Using cached questions instead.",
      });
      const offlineQuestions = await loadOfflineQuestions(
        currentRole,
        currentDifficulty,
      );
      setQuestions(offlineQuestions);
    },
  });

  const submitAnswerMutation = useMutation({
    mutationFn: async (params: {
      sessionId: string;
      questionText: string;
      questionType?: string;
      duration: number;
      confidenceScores: number[];
      engagementScores: number[];
      transcription?: string;
      relevanceScore?: number;
      fluencyScore?: number;
      feedback?: string;
      keywords?: string[];
    }) => {
      const res = await apiRequest(
        "POST",
        `/api/sessions/${params.sessionId}/answers`,
        {
          questionText: params.questionText,
          questionId: params.questionType,
          duration: params.duration,
          confidenceScores: params.confidenceScores,
          engagementScores: params.engagementScores,
          transcription: params.transcription,
          relevanceScore: params.relevanceScore,
          fluencyScore: params.fluencyScore,
          feedback: params.feedback,
          keywords: params.keywords,
        },
      );
      return res.json();
    },
  });

  const generateOfflineResult = () => {
    const avgConfidence =
      storedExpressionData.confidence.length > 0
        ? (storedExpressionData.confidence.reduce((a, b) => a + b, 0) /
            storedExpressionData.confidence.length) *
          100
        : 70 + Math.random() * 15;
    const avgEngagement =
      storedExpressionData.engagement.length > 0
        ? (storedExpressionData.engagement.reduce((a, b) => a + b, 0) /
            storedExpressionData.engagement.length) *
          100
        : 65 + Math.random() * 20;
    const relevanceScore = 70 + Math.random() * 20;
    const fluencyScore = 70 + Math.random() * 20;
    const overallScore = Math.round(
      (relevanceScore + fluencyScore + avgConfidence + avgEngagement) / 4,
    );

    return {
      id: currentSessionId || `offline-${Date.now()}`,
      date: new Date().toISOString(),
      role: currentRole,
      difficulty: currentDifficulty,
      overallScore,
      relevanceScore: Math.round(relevanceScore),
      fluencyScore: Math.round(fluencyScore),
      confidenceScore: Math.round(avgConfidence),
      engagementScore: Math.round(avgEngagement),
      keywords: ["communication", "problem-solving", "teamwork"],
      suggestions: [
        "Provide more specific examples from your experience",
        "Maintain consistent eye contact with the camera",
        "Speak at a slightly slower pace for better clarity",
      ],
      duration: sessionStats.totalTime,
    };
  };

  const completeSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      if (!isOnline || sessionId.startsWith("offline-")) {
        return generateOfflineResult();
      }
      const res = await apiRequest(
        "POST",
        `/api/sessions/${sessionId}/complete`,
        {},
      );
      return res.json();
    },
    onSuccess: (session) => {
      const result = {
        id: session.id || currentSessionId,
        date: session.completedAt || session.date || new Date().toISOString(),
        role: session.role || currentRole,
        difficulty: session.difficulty || currentDifficulty,
        overallScore: Math.round(session.overallScore || 0),
        relevanceScore: Math.round(session.relevanceScore || 0),
        fluencyScore: Math.round(session.fluencyScore || 0),
        confidenceScore: Math.round(session.confidenceScore || 0),
        engagementScore: Math.round(session.engagementScore || 0),
        keywords: session.keywords || [],
        suggestions: session.suggestions || [],
        duration: session.duration || 0,
        questions: session.questions || [],
      };
      addSessionResult(result);
      addXp(Math.round(result.overallScore * 1.5));
      setPhase("complete");
      setLocation("/report");
    },
    onError: () => {
      const offlineResult = generateOfflineResult();
      addSessionResult(offlineResult);
      addXp(Math.round(offlineResult.overallScore * 1.5));
      toast({
        title: "Saved offline",
        description:
          "Your session was saved locally. It will sync when you're back online.",
      });
      setPhase("complete");
      setLocation("/report");
    },
  });

  const handleStartInterview = () => {
    setPhase("consent");
  };

  const handleConsent = async () => {
    resetExpressionData();
    setPhase("practice");

    try {
      let effectiveDifficulty = currentDifficulty;

      if (isOnline) {
        const sessionRes = await apiRequest("POST", "/api/sessions", {
          role: currentRole,
          difficulty: currentDifficulty,
          userId: user?.id,
          mode: interviewMode,
          company: interviewMode === "company" ? selectedCompany : undefined,
        });
        const session = await sessionRes.json();
        setCurrentSessionId(session.id);

        if (session.adaptiveDifficulty) {
          effectiveDifficulty = session.adaptiveDifficulty;
          setAdaptiveDifficulty(session.adaptiveDifficulty);
          setDifficulty(session.adaptiveDifficulty);
        }
      } else {
        const offlineSessionId = `offline-${Date.now()}`;
        setCurrentSessionId(offlineSessionId);
      }

      generateQuestionsMutation.mutate({
        role: currentRole,
        difficulty: effectiveDifficulty,
        count: 5,
        interviewMode,
        company: interviewMode === "company" ? selectedCompany : undefined,
      });
    } catch {
      const offlineSessionId = `offline-${Date.now()}`;
      setCurrentSessionId(offlineSessionId);
      generateQuestionsMutation.mutate({
        role: currentRole,
        difficulty: currentDifficulty,
        count: 5,
        interviewMode,
        company: interviewMode === "company" ? selectedCompany : undefined,
      });
    }
  };

  const handleExpressionData = useCallback(
    (data: { confidence: number; engagement: number }) => {
      setExpressionData(data);
      addExpressionData(data.confidence, data.engagement);
    },
    [addExpressionData],
  );

  const handleStartRecording = async () => {
    setAnswerStartTime(Date.now());
    resetExpressionData();
    startRecording();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Check if browser supports MediaRecorder
      if (!window.MediaRecorder) {
        console.error("MediaRecorder not supported in this browser");
        return;
      }

      // Explicit type declaration
      let mediaRecorder: MediaRecorder;

      try {
        if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
          mediaRecorder = new MediaRecorder(stream, {
            mimeType: "audio/webm;codecs=opus",
          });
        } else if (MediaRecorder.isTypeSupported("audio/webm")) {
          mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
        } else {
          mediaRecorder = new MediaRecorder(stream);
        }
      } catch (error) {
        console.error("MediaRecorder initialization failed:", error);
        mediaRecorder = new MediaRecorder(stream);
      }

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onerror = (e) => {
        console.error("Recording error:", e);
      };

      mediaRecorder.start(1000); // collect audio chunks every 1 second
    } catch (err) {
      console.log("Audio recording not available:", err);
    }
  };

  const handleStopRecording = () => {
    stopRecording();

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
  };

  const evaluateAndSaveAnswer = async (answerText: string) => {
    const duration = answerStartTime
      ? Math.floor((Date.now() - answerStartTime) / 1000)
      : 0;
    const currentQuestion = questions[currentQuestionIndex];

    if (currentSessionId && currentQuestion) {
      try {
        const evalRes = await apiRequest("POST", "/api/evaluate", {
          question: currentQuestion.text,
          answer: answerText,
          type: currentQuestion.type || "spoken",
          role: currentRole,
        });
        const evalData = await evalRes.json();

        const strengths = evalData.strengths || "";
        const keywords =
          typeof strengths === "string" && strengths.length > 0
            ? strengths
                .split(",")
                .map((s: string) => s.trim())
                .filter(Boolean)
            : evalData.keywords || [];

        await submitAnswerMutation.mutateAsync({
          sessionId: currentSessionId,
          questionText: currentQuestion.text,
          questionType: currentQuestion.type || "written",
          duration,
          confidenceScores: storedExpressionData.confidence,
          engagementScores: storedExpressionData.engagement,
          transcription: answerText,
          relevanceScore: evalData.score || 0,
          fluencyScore: evalData.score || 0,
          feedback: evalData.feedback || "",
          keywords,
        });
      } catch (err) {
        console.error("Evaluation failed:", err);
        await submitAnswerMutation.mutateAsync({
          sessionId: currentSessionId,
          questionText: currentQuestion.text,
          questionType: currentQuestion.type || "written",
          duration,
          confidenceScores: storedExpressionData.confidence,
          engagementScores: storedExpressionData.engagement,
          transcription: answerText,
          relevanceScore: 0,
          feedback: "Evaluation unavailable",
          keywords: [],
        });
      }
    }

    setSessionStats((prev) => ({
      questionsAnswered: prev.questionsAnswered + 1,
      totalTime: prev.totalTime + duration,
    }));

    resetExpressionData();
    moveToNextOrComplete();
  };

  const moveToNextOrComplete = () => {
    if (currentQuestionIndex >= questions.length - 1) {
      if (currentSessionId) {
        const avgConf =
          storedExpressionData.confidence.length > 0
            ? storedExpressionData.confidence.reduce((a, b) => a + b, 0) /
              storedExpressionData.confidence.length
            : 0.5;
        const dominantExpression =
          avgConf > 0.6 ? "happy" : avgConf > 0.3 ? "neutral" : "sad";

        apiRequest("POST", "/api/interview/facial", {
          sessionId: currentSessionId,
          facialData: {
            dominantExpression,
            confidence: Math.round(avgConf * 100) / 100,
          },
        }).catch(() => {});

        completeSessionMutation.mutate(currentSessionId);
      }
    } else {
      nextQuestion();
    }
  };

  const handleSubmitText = async (text: string) => {
    if (!answerStartTime) {
      setAnswerStartTime(Date.now());
    }
    setIsSubmitting(true);
    toast({
      title: "Evaluating your answer...",
      description: "Please wait while AI scores your response.",
    });
    await evaluateAndSaveAnswer(text);
    setIsSubmitting(false);
  };

  const handleSubmitSpeech = async () => {
    handleStopRecording();

    // wait for final audio chunk
    await new Promise((resolve) => setTimeout(resolve, 500));

    setIsSubmitting(true);

    toast({
      title: "Processing your answer...",
      description: "Transcribing and evaluating...",
    });

    let transcription = "";

    try {
      if (audioChunksRef.current.length === 0) {
        console.log("No audio chunks recorded");
      } else {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/webm",
        });

        console.log("Audio size:", audioBlob.size);

        // Convert blob → base64
        const reader = new FileReader();

        const base64Audio = await new Promise<string>((resolve) => {
          reader.onloadend = () => {
            const base64String = reader.result as string;
            resolve(base64String.split(",")[1]); // remove data header
          };
          reader.readAsDataURL(audioBlob);
        });

        const response = await fetch("/api/analyze/transcribe", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            audioBase64: base64Audio,
          }),
        });

        const data = await response.json();

        transcription = data.transcription || "";

        console.log("Transcribed text:", transcription);
      }
    } catch (err) {
      console.error("Transcription failed:", err);
    }

    const answerText =
      transcription && transcription.trim().length > 0
        ? transcription
        : "No speech detected";

    await evaluateAndSaveAnswer(answerText);

    setIsSubmitting(false);
  };

  const handleSkip = () => {
    if (isRecording) {
      handleStopRecording();
    }
    resetExpressionData();
    moveToNextOrComplete();
  };

  const currentQuestion = questions[currentQuestionIndex];
  const isLoading = generateQuestionsMutation.isPending || isSubmitting;

  if (phase === "select") {
    return (
      <div className="min-h-screen pt-20 pb-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold mb-2">
              Start Interview Practice
            </h1>
            <p className="text-muted-foreground">
              Choose your target role and difficulty level to begin
            </p>
          </div>

          <div className="mb-8">
            <LevelIndicator level={level} xp={xp} />
          </div>

          {!isOnline && (
            <Card className="mb-6 border-yellow-500/50 bg-yellow-500/10">
              <CardContent className="p-4 flex items-center gap-3">
                <WifiOff className="w-5 h-5 text-yellow-600" />
                <div>
                  <p className="font-medium text-yellow-700 dark:text-yellow-400">
                    Offline Mode
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Using cached questions. Your progress will sync when online.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          <RoleSelector
            selectedRole={currentRole}
            selectedDifficulty={currentDifficulty}
            interviewMode={interviewMode}
            selectedCompany={selectedCompany}
            onRoleChange={setRole}
            onDifficultyChange={setDifficulty}
            onModeChange={setInterviewMode}
            onCompanyChange={setSelectedCompany}
            onStart={handleStartInterview}
          />
        </div>
      </div>
    );
  }

  if (phase === "consent") {
    return (
      <div className="min-h-screen pt-20 pb-12">
        <ConsentModal
          open={true}
          onConsent={handleConsent}
          onCancel={() => setPhase("select")}
        />
      </div>
    );
  }

  if (!currentQuestion && phase === "practice") {
    return (
      <div className="min-h-screen pt-20 pb-12 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Preparing your interview...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Button
            variant="ghost"
            onClick={() => {
              reset();
              setPhase("select");
            }}
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Selection
          </Button>

          <div className="flex items-center gap-4">
            {isOnline ? (
              <Badge variant="secondary" className="flex items-center gap-1">
                <Wifi className="w-3 h-3" />
                Online
              </Badge>
            ) : (
              <Badge variant="outline" className="flex items-center gap-1">
                <WifiOff className="w-3 h-3" />
                Offline
              </Badge>
            )}
            <Badge variant="outline">
              Question {currentQuestionIndex + 1} of {questions.length}
            </Badge>
            {adaptiveDifficulty && (
              <Badge
                variant="secondary"
                data-testid="badge-adaptive-difficulty"
              >
                Difficulty: {adaptiveDifficulty}
              </Badge>
            )}
            {interviewMode === "company" && selectedCompany && (
              <Badge variant="default" data-testid="badge-company-mode">
                {selectedCompany}
              </Badge>
            )}
          </div>
        </div>

        <div className="mb-6">
          <Progress
            value={((currentQuestionIndex + 1) / questions.length) * 100}
            className="h-2"
          />
        </div>

        {isSubmitting && (
          <div className="mb-6 flex items-center gap-3 p-4 bg-primary/5 border border-primary/20 rounded-lg">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <span className="text-sm text-muted-foreground">
              Evaluating your answer...
            </span>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <CameraFeed
              isRecording={isRecording}
              showControls={true}
              onExpressionData={handleExpressionData}
            />

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  Live Metrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Confidence</span>
                    <span className="font-medium">
                      {Math.round(expressionData.confidence * 100)}%
                    </span>
                  </div>
                  <Progress
                    value={expressionData.confidence * 100}
                    className="h-2"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Engagement</span>
                    <span className="font-medium">
                      {Math.round(expressionData.engagement * 100)}%
                    </span>
                  </div>
                  <Progress
                    value={expressionData.engagement * 100}
                    className="h-2"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Answered
                  </span>
                  <span className="font-medium">
                    {sessionStats.questionsAnswered}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Session Time
                  </span>
                  <span className="font-medium">
                    {Math.floor(sessionStats.totalTime / 60)}m{" "}
                    {sessionStats.totalTime % 60}s
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            {currentQuestion && (
              <QuestionCard
                questionNumber={currentQuestionIndex + 1}
                totalQuestions={questions.length}
                question={currentQuestion.text}
                questionType={currentQuestion.type || "spoken"}
                role={currentRole
                  .replace("-", " ")
                  .replace(/\b\w/g, (c) => c.toUpperCase())}
                difficulty={currentDifficulty}
                isRecording={isRecording}
                showTimer={true}
                timeLimit={120}
                onStartRecording={handleStartRecording}
                onStopRecording={handleStopRecording}
                onSkip={handleSkip}
                onSubmitText={handleSubmitText}
                onSubmitSpeech={handleSubmitSpeech}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
