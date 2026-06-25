import ProgressBadge from "../ProgressBadge";

export default function ProgressBadgeExample() {
  return (
    <div className="grid grid-cols-2 gap-4 max-w-md">
      <ProgressBadge
        id="first-interview"
        name="First Steps"
        description="Complete your first interview"
        icon="rocket"
        unlocked={true}
        unlockedAt="2024-01-15"
      />
      <ProgressBadge
        id="confident-speaker"
        name="Confident Speaker"
        description="Score 85+ on confidence"
        icon="shield"
        unlocked={false}
      />
    </div>
  );
}
