import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { useTRPC } from "@/shared/lib/trpc";
import { cn } from "@/shared/lib/utils";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../../shared/components/ui/empty";

const STATUS_CLASSES: Record<string, string> = {
  on_time:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  late: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  absent: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

const STATUS_LABELS: Record<string, string> = {
  on_time: "On Time",
  late: "Late",
  absent: "Absent",
};

export default function RecentActivity() {
  const trpc = useTRPC();
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const { data, isLoading } = useQuery(
    trpc.attendance.getMyHistory.queryOptions({ month })
  );

  const formatTime = (iso: string | null | undefined) => {
    if (!iso) {
      return "—";
    }
    return new Date(iso).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(`${dateStr}T12:00:00Z`);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  // Show most recent 5 records
  const recentRecords = data?.records
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <Card className="md:col-span-2 lg:col-span-3">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Your attendance history</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-muted-foreground text-sm">Loading...</p>
        ) : (
          <div className="space-y-3">
            {recentRecords?.length === 0 && (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <HugeiconsIcon icon={Calendar03Icon} />
                  </EmptyMedia>
                  <EmptyTitle>No activity yet</EmptyTitle>
                  <EmptyDescription>
                    No attendance records found for this month.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
            {recentRecords?.map((record) => (
              <div
                className="flex items-center justify-between rounded-lg border bg-card p-3 transition-colors hover:bg-accent/50"
                key={record.id}
              >
                <div className="flex items-center gap-4">
                  <HugeiconsIcon
                    className="size-5 text-muted-foreground"
                    icon={Calendar03Icon}
                  />
                  <div>
                    <p className="font-medium">{formatDate(record.date)}</p>
                    <p className="text-muted-foreground text-sm">
                      {formatTime(record.checkInTime)} -{" "}
                      {formatTime(record.checkOutTime)}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 font-medium text-xs",
                    STATUS_CLASSES[record.status] ??
                      "bg-muted text-muted-foreground"
                  )}
                >
                  {STATUS_LABELS[record.status] ?? record.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
