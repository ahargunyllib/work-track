import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { BedSingle02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export function LeaveBalanceCard() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
            <HugeiconsIcon
              className="size-5 text-primary"
              icon={BedSingle02Icon}
            />
          </div>
          <div>
            <CardTitle>Leave Balance</CardTitle>
            <CardDescription>Remaining days</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-sm">
                Annual Leave
              </span>
              <span className="font-bold text-2xl text-primary">12 days</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary" style={{ width: "60%" }} />
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-sm">Sick Leave</span>
              <span className="font-bold text-2xl">8 days</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-chart-2" style={{ width: "80%" }} />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
