import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { useTRPC } from "@/shared/lib/trpc";
import { useQuery } from "@tanstack/react-query";

export const QuickStats = () => {
  const trpc = useTRPC();
  const { data, isLoading } = useQuery(
    trpc.attendance.getMyAnalytics.queryOptions({ months: 1 })
  );

  const summary = data?.currentMonthSummary;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Stats</CardTitle>
        <CardDescription>Recent performance</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-muted-foreground text-sm">Loading...</p>
        ) : (
          <div className="space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-muted-foreground text-sm">
                  Average Check-in Time
                </span>
              </div>
              <p className="font-bold text-2xl">
                {summary?.averageCheckInTime
                  ? (() => {
                      const [h, m] = summary.averageCheckInTime.split(":");
                      const hour = Number(h);
                      const ampm = hour >= 12 ? "PM" : "AM";
                      const displayHour = hour > 12 ? hour - 12 : hour || 12;
                      return `${displayHour}:${m} ${ampm}`;
                    })()
                  : "—"}
              </p>
              {summary?.averageCheckInTime && (
                <p className="mt-1 text-green-600 text-xs dark:text-green-400">
                  Within grace period
                </p>
              )}
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-muted-foreground text-sm">
                  On-time Rate
                </span>
              </div>
              <p className="font-bold text-2xl">
                {summary ? `${summary.onTimeRate}%` : "—"}
              </p>
              <p className="mt-1 text-muted-foreground text-xs">This month</p>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-muted-foreground text-sm">
                  Attendance Score
                </span>
              </div>
              <p className="font-bold text-2xl">
                {summary ? `${summary.attendanceScore}%` : "—"}
              </p>
              <p className="mt-1 text-muted-foreground text-xs">This month</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
