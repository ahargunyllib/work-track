import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/shared/components/ui/empty";
import { useTRPC } from "@/shared/lib/trpc";
import { cn } from "@/shared/lib/utils";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";
import { LeaveBalanceCard } from "./leave-balance-card";
import { RequestLeaveDialog } from "./request-leave-dialog";

function getStatusLabel(status: string) {
  switch (status) {
    case "pending":
      return "Pending";
    case "approved":
      return "Approved";
    case "rejected":
      return "Rejected";
    default:
      return "Unknown";
  }
}

function getStatusClassName(status: string) {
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

export const MyLeaveCard = () => {
  const trpc = useTRPC();
  const { data: leaves, isLoading } = useQuery(
    trpc.nonWorkingDay.getMyLeave.queryOptions()
  );

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <Card className="md:col-span-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>My Leave Requests</CardTitle>
              <CardDescription>
                View and manage your leave requests
              </CardDescription>
            </div>
            <RequestLeaveDialog />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground text-sm">Loading...</p>
          ) : (
            <div className="space-y-3">
              {leaves?.length === 0 && (
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <HugeiconsIcon icon={Calendar03Icon} />
                    </EmptyMedia>
                    <EmptyTitle>No leave requests yet</EmptyTitle>
                    <EmptyDescription>
                      Use the button above to submit your first leave request.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
              {leaves?.map((leave) => (
                <div
                  className="space-y-3 rounded-lg border bg-card p-4"
                  key={leave.id}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold">{leave.reason}</p>
                      <p className="text-muted-foreground text-sm">
                        {leave.type === "sick_leave"
                          ? "Sick Leave"
                          : "Annual Leave"}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 font-medium text-xs",
                        getStatusClassName(leave.status)
                      )}
                    >
                      {getStatusLabel(leave.status)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground text-sm">
                    <span>
                      {new Date(leave.startDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}{" "}
                      -{" "}
                      {new Date(leave.endDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <LeaveBalanceCard />
    </div>
  );
};
