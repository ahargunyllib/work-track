import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { cn } from "@/shared/lib/utils";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../../shared/components/ui/empty";

type DailyLogEntry =
  | { date: string; dayOfWeek: string; type: "weekend" }
  | { date: string; dayOfWeek: string; type: "pre_employment" }
  | { date: string; dayOfWeek: string; type: "holiday"; note?: string | null }
  | {
      date: string;
      dayOfWeek: string;
      type: "leave";
      leaveType?: string;
      note?: string | null;
    }
  | {
      date: string;
      dayOfWeek: string;
      type: "present";
      status: string;
      checkInTime?: string | null;
      checkOutTime?: string | null;
      lateMinutes: number;
      penaltyPercentage: number;
    }
  | { date: string; dayOfWeek: string; type: "absent" };

type DailyLogProps = {
  entries: DailyLogEntry[];
};

const STATUS_CLASSES: Record<string, string> = {
  on_time:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  late: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  absent: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

function formatTime(iso: string | null | undefined) {
  if (!iso) {
    return "—";
  }
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function getRowLabel(entry: DailyLogEntry) {
  switch (entry.type) {
    case "present":
      return entry.status === "on_time" ? "On Time" : "Late";
    case "absent":
      return "Absent";
    case "holiday":
      return "Holiday";
    case "leave":
      return entry.leaveType === "sick_leave" ? "Sick Leave" : "Leave";
    case "weekend":
      return "Weekend";
    case "pre_employment":
      return "—";
    default:
      return "—";
  }
}

function getRowClass(entry: DailyLogEntry) {
  switch (entry.type) {
    case "present":
      return STATUS_CLASSES[entry.status] ?? "";
    case "absent":
      return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
    case "holiday":
    case "leave":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
    default:
      return "bg-muted text-muted-foreground";
  }
}

export const DailyLog = ({ entries }: DailyLogProps) => {
  // Only show working day entries (skip weekends and pre-employment)
  const workingEntries = entries.filter(
    (e) => e.type !== "weekend" && e.type !== "pre_employment"
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Attendance Log</CardTitle>
        <CardDescription>
          Detailed check-in and check-out records
        </CardDescription>
      </CardHeader>
      <CardContent>
        {workingEntries.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <HugeiconsIcon icon={Calendar03Icon} />
              </EmptyMedia>
              <EmptyTitle>No records found</EmptyTitle>
              <EmptyDescription>
                No working day entries for this period.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Day</TableHead>
                  <TableHead>Check In</TableHead>
                  <TableHead>Check Out</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Penalty</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workingEntries.map((entry) => (
                  <TableRow key={entry.date}>
                    <TableCell className="font-medium">
                      {new Date(`${entry.date}T12:00:00Z`).toLocaleDateString(
                        "en-US",
                        { month: "short", day: "numeric" }
                      )}
                    </TableCell>
                    <TableCell>{entry.dayOfWeek}</TableCell>
                    <TableCell>
                      {entry.type === "present"
                        ? formatTime(entry.checkInTime)
                        : "—"}
                    </TableCell>
                    <TableCell>
                      {entry.type === "present"
                        ? formatTime(entry.checkOutTime)
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-0.5 font-medium text-xs",
                          getRowClass(entry)
                        )}
                      >
                        {getRowLabel(entry)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {entry.type === "present" &&
                      entry.penaltyPercentage > 0 ? (
                        <span className="font-medium text-amber-600 dark:text-amber-400">
                          -{entry.penaltyPercentage}%
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
