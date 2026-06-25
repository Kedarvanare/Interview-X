import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Zap, Trophy } from "lucide-react";

interface LevelIndicatorProps {
  level: number;
  xp: number;
  xpToNextLevel?: number;
}

export default function LevelIndicator({
  level,
  xp,
  xpToNextLevel = 500,
}: LevelIndicatorProps) {
  const currentLevelXp = xp % xpToNextLevel;
  const progressPercentage = (currentLevelXp / xpToNextLevel) * 100;

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Trophy className="w-8 h-8 text-primary" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-display font-bold text-sm">
              {level}
            </div>
          </div>

          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="font-semibold">Level {level}</span>
              <div className="flex items-center gap-1 text-primary">
                <Zap className="w-4 h-4" />
                <span className="font-medium text-sm" data-testid="text-xp-progress">
                  {currentLevelXp} / {xpToNextLevel} XP
                </span>
              </div>
            </div>
            <Progress value={progressPercentage} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {xpToNextLevel - currentLevelXp} XP to level {level + 1}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
