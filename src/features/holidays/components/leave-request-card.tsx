import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { cn } from "@/shared/lib/utils";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

const mockLeaveRequests = [
  {
    id: "1",
    employee: "Alice Johnson",
    type: "approved_leave",
    startDate: "2026-03-15",
    endDate: "2026-03-20",
    reason: "Family vacation",
    status: "pending",
  },
  {
    id: "2",
    employee: "Bob Smith",
    type: "sick_leave",
    startDate: "2026-02-10",
    endDate: "2026-02-12",
    reason: "Medical appointment",
    status: "approved",
  },
];

export default function LeaveRequestCard() {
  function getLeaveRequestLabel(status: string) {
    switch (status) {
      case "pending":
        return "Pending";
      case "approved":
        return "Approved";
      default:
        return "Unknown";
    }
  }

  function getLeaveRequestLabelClassName(status: string) {
    switch (status) {
      case "pending":
        return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400";
      case "approved":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      default:
        return "";
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pending Leave Requests</CardTitle>
        <CardDescription>
          Review and approve employee leave requests
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {mockLeaveRequests.map((request) => (
            <div
              className="space-y-2 rounded-lg border bg-card p-4"
              key={request.id}
            >
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <p className="font-semibold text-lg">{request.employee}</p>
                  <p className="text-muted-foreground text-sm">
                    {request.type === "sick_leave"
                      ? "Sick Leave"
                      : "Annual Leave"}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 font-medium text-xs",
                    getLeaveRequestLabelClassName(request.status)
                  )}
                >
                  {getLeaveRequestLabel(request.status)}
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <HugeiconsIcon
                    className="size-4 text-muted-foreground"
                    icon={Calendar03Icon}
                  />
                  <span>
                    {new Date(request.startDate).toLocaleDateString()} -{" "}
                    {new Date(request.endDate).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-muted-foreground text-sm">
                  <strong>Reason:</strong> {request.reason}
                </p>
              </div>
              {request.status === "pending" && (
                <div className="flex gap-2">
                  <Button className="flex-1" size="sm">
                    Approve
                  </Button>
                  <Button className="flex-1" size="sm" variant="destructive">
                    Reject
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
