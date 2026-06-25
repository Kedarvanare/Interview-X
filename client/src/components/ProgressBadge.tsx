import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Rocket,
  MessageCircle,
  Shield,
  Flame,
  Star,
  Cpu,
  Award,
  Target,
  Zap,
  Crown,
} from "lucide-react";

interface ProgressBadgeProps {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  rocket: Rocket,
  "message-circle": MessageCircle,
  shield: Shield,
  flame: Flame,
  star: Star,
  cpu: Cpu,
  award: Award,
  target: Target,
  zap: Zap,
  crown: Crown,
};

export default function ProgressBadge({
  name,
  description,
  icon,
  unlocked,
  unlockedAt,
}: ProgressBadgeProps) {
  const Icon = iconMap[icon] || Award;

  return (
    <Card
      className={`transition-all ${
        unlocked ? "" : "opacity-50 grayscale"
      }`}
    >
      <CardContent className="p-4 flex flex-col items-center text-center">
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center mb-3 ${
            unlocked
              ? "bg-primary/10 text-primary ring-2 ring-primary/20"
              : "bg-muted text-muted-foreground"
          }`}
        >
          <Icon className="w-8 h-8" />
        </div>
        <h3 className="font-semibold mb-1">{name}</h3>
        <p className="text-sm text-muted-foreground mb-2">{description}</p>
        {unlocked && unlockedAt && (
          <Badge variant="secondary" className="text-xs">
            Unlocked {new Date(unlockedAt).toLocaleDateString()}
          </Badge>
        )}
        {!unlocked && (
          <Badge variant="outline" className="text-xs">
            Locked
          </Badge>
        )}
      </CardContent>
    </Card>
  );
}
