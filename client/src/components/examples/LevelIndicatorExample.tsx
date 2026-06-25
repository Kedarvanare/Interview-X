import LevelIndicator from "../LevelIndicator";

export default function LevelIndicatorExample() {
  return (
    <div className="max-w-md">
      <LevelIndicator level={5} xp={1250} xpToNextLevel={500} />
    </div>
  );
}
