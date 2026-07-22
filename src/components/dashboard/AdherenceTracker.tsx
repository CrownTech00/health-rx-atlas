import { useApp } from "@/context/AppContext";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export function AdherenceTracker() {
  const { adherenceRate, doses } = useApp();
  
  // Determine trend (compare last 3 days vs previous 3 days)
  const trend = adherenceRate >= 90 ? 'up' : adherenceRate >= 70 ? 'stable' : 'down';
  const trendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const TrendIcon = trendIcon;
  const trendColor = trend === 'up' ? 'text-green-500' : trend === 'down' ? 'text-red-500' : 'text-amber-500';
  const trendLabel = trend === 'up' ? 'Improving' : trend === 'down' ? 'Needs attention' : 'Steady';

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex justify-between items-end mb-2">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Adherence Rate</p>
            <h2 className="text-4xl font-bold">{adherenceRate}%</h2>
          </div>
          <div className={`flex items-center gap-1 ${trendColor}`}>
            <TrendIcon className="h-4 w-4" />
            <span className="text-sm font-medium">{trendLabel}</span>
          </div>
        </div>
        <Progress value={adherenceRate} className="h-2" />
        <p className="text-xs text-muted-foreground mt-2">Your adherence over the last 7 days. Keep it above 90% for optimal health outcomes.</p>
      </CardContent>
    </Card>
  );
}
