import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { useTRPC } from "@/shared/lib/trpc";
import { useQuery } from "@tanstack/react-query";

export const MonthSummary = () => {
  const trpc = useTRPC();
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const { data, isLoading } = useQuery(
    trpc.attendance.getMyHistory.queryOptions({ month })
  );

  const summary = data?.summary;

  return (
    <Card>
      <CardHeader>
        <CardTitle>This Month</CardTitle>
        <CardDescription>Your attendance summary</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-muted-foreground text-sm">Loading...</p>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-sm">
                Working Days
              </span>
              <span className="font-bold text-2xl">
                {summary?.workingDays ?? "—"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-sm">
                Days Present
              </span>
              <span className="font-bold text-2xl text-green-600 dark:text-green-400">
                {summary?.presentDays ?? "—"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-sm">Days Late</span>
              <span className="font-bold text-2xl text-amber-600 dark:text-amber-400">
                {summary?.lateDays ?? "—"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-sm">Days Absent</span>
              <span className="font-bold text-2xl text-red-600 dark:text-red-400">
                {summary?.absentDays ?? "—"}
              </span>
            </div>
            <div className="border-t pt-4">
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">Attendance Score</span>
                <span className="font-bold text-3xl text-primary">
                  {summary ? `${summary.attendanceScore}%` : "—"}
                </span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
