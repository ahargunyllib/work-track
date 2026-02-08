import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";

type SummaryCardsProps = {
  workingDays: number;
  presentDays: number;
  lateDays: number;
  attendanceScore: number;
  totalLatePenalty: number;
};

function getScoreLabel(score: number): { label: string; className: string } {
  if (score >= 95) {
    return {
      label: "Excellent performance",
      className: "text-green-600 dark:text-green-400",
    };
  }
  if (score >= 85) {
    return {
      label: "Good performance",
      className: "text-green-600 dark:text-green-400",
    };
  }
  if (score >= 75) {
    return {
      label: "Fair performance",
      className: "text-amber-600 dark:text-amber-400",
    };
  }
  return {
    label: "Needs improvement",
    className: "text-red-600 dark:text-red-400",
  };
}

export const SummaryCards = ({
  workingDays,
  presentDays,
  lateDays,
  attendanceScore,
  totalLatePenalty,
}: SummaryCardsProps) => {
  const { label, className } = getScoreLabel(attendanceScore);
  const attendanceRate =
    workingDays > 0 ? ((presentDays / workingDays) * 100).toFixed(1) : "0.0";

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="pb-3">
          <CardDescription>Working Days</CardDescription>
          <CardTitle className="text-3xl">{workingDays}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">
            Excluding weekends and holidays
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardDescription>Days Present</CardDescription>
          <CardTitle className="text-3xl text-green-600 dark:text-green-400">
            {presentDays}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">
            {attendanceRate}% attendance rate
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardDescription>Days Late</CardDescription>
          <CardTitle className="text-3xl text-amber-600 dark:text-amber-400">
            {lateDays}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">
            Total penalty: {totalLatePenalty.toFixed(1)}%
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardDescription>Final Score</CardDescription>
          <CardTitle className="text-3xl text-primary">
            {attendanceScore}%
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className={`font-medium text-xs ${className}`}>{label}</p>
        </CardContent>
      </Card>
    </div>
  );
};
