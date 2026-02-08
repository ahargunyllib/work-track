import { Button } from "@/shared/components/ui/button";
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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export default function LeaveRequestCard() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const { data: requests, isLoading } = useQuery(
    trpc.nonWorkingDay.listLeaveRequests.queryOptions()
  );

  const approveMutation = useMutation(
    trpc.nonWorkingDay.approveLeave.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries(
          trpc.nonWorkingDay.listLeaveRequests.queryFilter()
        );
      },
    })
  );

  const rejectMutation = useMutation(
    trpc.nonWorkingDay.rejectLeave.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries(
          trpc.nonWorkingDay.listLeaveRequests.queryFilter()
        );
      },
    })
  );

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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pending Leave Requests</CardTitle>
        <CardDescription>
          Review and approve employee leave requests
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-muted-foreground text-sm">Loading requests...</p>
        ) : (
          <div className="space-y-3">
            {requests?.length === 0 && (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <HugeiconsIcon icon={Calendar03Icon} />
                  </EmptyMedia>
                  <EmptyTitle>No leave requests</EmptyTitle>
                  <EmptyDescription>
                    There are no pending leave requests to review.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
            {requests?.map((request) => (
              <div
                className="space-y-2 rounded-lg border bg-card p-4"
                key={request.id}
              >
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-lg">
                      {request.employeeName}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {request.type === "sick_leave"
                        ? "Sick Leave"
                        : "Annual Leave"}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 font-medium text-xs",
                      getStatusClassName(request.status)
                    )}
                  >
                    {getStatusLabel(request.status)}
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
                    <Button
                      className="flex-1"
                      disabled={
                        approveMutation.isPending || rejectMutation.isPending
                      }
                      onClick={() => approveMutation.mutate({ id: request.id })}
                      size="sm"
                    >
                      Approve
                    </Button>
                    <Button
                      className="flex-1"
                      disabled={
                        approveMutation.isPending || rejectMutation.isPending
                      }
                      onClick={() => rejectMutation.mutate({ id: request.id })}
                      size="sm"
                      variant="destructive"
                    >
                      Reject
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
