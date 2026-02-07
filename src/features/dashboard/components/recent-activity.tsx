import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "@/shared/lib/utils";

export default function RecentActivity() {
  const getStatusClass = (status: string) => {
    switch (status) {
      case "on_time":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "late":
        return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400";
      default:
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "on_time":
        return "On Time";
      case "late":
        return "Late";
      default:
        return "Absent";
    }
  };

  return (
    <Card className="md:col-span-2 lg:col-span-3">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Your attendance history</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {[
            {
              date: "Today",
              checkIn: "8:45 AM",
              checkOut: "5:30 PM",
              status: "on_time",
            },
            {
              date: "Yesterday",
              checkIn: "9:10 AM",
              checkOut: "5:15 PM",
              status: "late",
            },
            {
              date: "Feb 6, 2026",
              checkIn: "8:30 AM",
              checkOut: "5:45 PM",
              status: "on_time",
            },
            {
              date: "Feb 5, 2026",
              checkIn: "—",
              checkOut: "—",
              status: "absent",
            },
            {
              date: "Feb 4, 2026",
              checkIn: "8:55 AM",
              checkOut: "5:20 PM",
              status: "on_time",
            },
          ].map((day) => (
            <div
              className="flex items-center justify-between rounded-lg border bg-card p-3 transition-colors hover:bg-accent/50"
              key={day.date}
            >
              <div className="flex items-center gap-4">
                <HugeiconsIcon
                  className="size-5 text-muted-foreground"
                  icon={Calendar03Icon}
                />
                <div>
                  <p className="font-medium">{day.date}</p>
                  <p className="text-muted-foreground text-sm">
                    {day.checkIn} - {day.checkOut}
                  </p>
                </div>
              </div>
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 font-medium text-xs",
                  getStatusClass(day.status)
                )}
              >
                {getStatusLabel(day.status)}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
