import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { LeaveBalanceCard } from "./leave-balance-card";
import { RequestLeaveDialog } from "./request-leave-dialog";

export const MyLeaveCard = () => {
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
          <div className="space-y-3">
            <div className="space-y-3 rounded-lg border bg-card p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">Family Vacation</p>
                  <p className="text-muted-foreground text-sm">Annual Leave</p>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-medium text-amber-800 text-xs dark:bg-amber-900/30 dark:text-amber-400">
                  Pending
                </span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <span>Mar 15, 2026 - Mar 20, 2026 (6 days)</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <LeaveBalanceCard />
    </div>
  );
};
