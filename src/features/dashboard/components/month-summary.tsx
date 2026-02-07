import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";

export const MonthSummary = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>This Month</CardTitle>
        <CardDescription>Your attendance summary</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-sm">Working Days</span>
            <span className="font-bold text-2xl">22</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-sm">Days Present</span>
            <span className="font-bold text-2xl text-green-600 dark:text-green-400">
              18
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-sm">Days Late</span>
            <span className="font-bold text-2xl text-amber-600 dark:text-amber-400">
              2
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-sm">Days Absent</span>
            <span className="font-bold text-2xl text-red-600 dark:text-red-400">
              2
            </span>
          </div>
          <div className="border-t pt-4">
            <div className="flex items-center justify-between">
              <span className="font-medium text-sm">Attendance Score</span>
              <span className="font-bold text-3xl text-primary">94.5%</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
