import { useState } from "react";
import QuestionCard from "../QuestionCard";

export default function QuestionCardExample() {
  const [isRecording, setIsRecording] = useState(false);

  return (
    <div className="max-w-2xl">
      <QuestionCard
        questionNumber={1}
        totalQuestions={5}
        question="Tell me about a time when you had to work with a difficult team member. How did you handle the situation and what was the outcome?"
        role="Backend Developer"
        difficulty="intermediate"
        isRecording={isRecording}
        showTimer={true}
        timeLimit={120}
        onStartRecording={() => setIsRecording(true)}
        onStopRecording={() => setIsRecording(false)}
        onSkip={() => console.log("Skip clicked")}
        onSubmit={() => console.log("Submit clicked")}
      />
    </div>
  );
}
