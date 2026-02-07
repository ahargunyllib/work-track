import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { PresentationBarChart01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export const BreakdownSection = () => {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <div className="flex items-center gap-3">
            <HugeiconsIcon
              className="size-6 text-primary"
              icon={PresentationBarChart01Icon}
            />
            <div>
              <CardTitle>Attendance Breakdown</CardTitle>
              <CardDescription>
                Status distribution for the month
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-medium text-sm">On Time</span>
                <span className="text-muted-foreground text-sm">
                  16 days (72.7%)
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-green-500"
                  style={{ width: "72.7%" }}
                />
              </div>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-medium text-sm">Late</span>
                <span className="text-muted-foreground text-sm">
                  2 days (9.1%)
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-amber-500"
                  style={{ width: "9.1%" }}
                />
              </div>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-medium text-sm">Absent</span>
                <span className="text-muted-foreground text-sm">
                  2 days (9.1%)
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-red-500" style={{ width: "9.1%" }} />
              </div>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-medium text-sm">Leave</span>
                <span className="text-muted-foreground text-sm">
                  2 days (9.1%)
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-blue-500" style={{ width: "9.1%" }} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Late Analysis</CardTitle>
          <CardDescription>Late arrival patterns</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <p className="mb-1 text-muted-foreground text-sm">
                Average Late Minutes
              </p>
              <p className="font-bold text-2xl">15 min</p>
            </div>
            <div>
              <p className="mb-1 text-muted-foreground text-sm">
                Total Late Minutes
              </p>
              <p className="font-bold text-2xl">30 min</p>
            </div>
            <div>
              <p className="mb-1 text-muted-foreground text-sm">
                Total Penalty
              </p>
              <p className="font-bold text-2xl text-amber-600 dark:text-amber-400">
                2.0%
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
