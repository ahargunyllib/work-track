import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";

export const QuickStats = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Stats</CardTitle>
        <CardDescription>Recent performance</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-muted-foreground text-sm">
                Average Check-in Time
              </span>
            </div>
            <p className="font-bold text-2xl">8:52 AM</p>
            <p className="mt-1 text-green-600 text-xs dark:text-green-400">
              Within grace period
            </p>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-muted-foreground text-sm">
                On-time Rate
              </span>
            </div>
            <p className="font-bold text-2xl">90%</p>
            <p className="mt-1 text-muted-foreground text-xs">Last 30 days</p>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-muted-foreground text-sm">
                Leave Balance
              </span>
            </div>
            <p className="font-bold text-2xl">12 days</p>
            <p className="mt-1 text-muted-foreground text-xs">
              Annual leave remaining
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
