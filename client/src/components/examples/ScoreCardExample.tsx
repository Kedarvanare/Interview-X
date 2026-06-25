import ScoreCard from "../ScoreCard";

export default function ScoreCardExample() {
  return (
    <div className="max-w-2xl">
      <ScoreCard
        overallScore={78}
        relevanceScore={82}
        fluencyScore={75}
        confidenceScore={80}
        engagementScore={74}
        keywords={["API", "scalability", "microservices", "database", "REST"]}
        suggestions={[
          "Provide more concrete examples from your past experience",
          "Speak with more clarity when explaining technical terms",
          "Maintain more consistent eye contact with the camera",
        ]}
      />
    </div>
  );
}
