import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";

type CurrentMonthSummary = {
  attendanceScore: number;
  presentDays: number;
  workingDays: number;
  averageCheckInTime: string | null;
  onTimeRate: number;
};

type AnalyticsStatsProps = {
  summary: CurrentMonthSummary;
};

export function AnalyticsStats({ summary }: AnalyticsStatsProps) {
  const attendanceRate =
    summary.workingDays > 0
      ? ((summary.presentDays / summary.workingDays) * 100).toFixed(1)
      : "0.0";

  const formattedCheckIn = summary.averageCheckInTime
    ? (() => {
        const [h, m] = summary.averageCheckInTime.split(":").map(Number);
        const period = h >= 12 ? "PM" : "AM";
        const hour = h % 12 || 12;
        return `${hour}:${String(m).padStart(2, "0")} ${period}`;
      })()
    : "—";

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardDescription>Attendance Score</CardDescription>
          </div>
          <CardTitle className="text-3xl text-primary">
            {summary.attendanceScore}%
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">Current month</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Present Days</CardDescription>
          <CardTitle className="text-3xl">
            {summary.presentDays}/{summary.workingDays}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">
            {attendanceRate}% attendance rate
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Avg Check-in Time</CardDescription>
          <CardTitle className="text-3xl">{formattedCheckIn}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">Current month average</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>On-time Rate</CardDescription>
          <CardTitle className="text-3xl">{summary.onTimeRate}%</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">Current month</p>
        </CardContent>
      </Card>
    </div>
  );
}
