import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";

export function AnalyticsStats() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardDescription>Attendance Score</CardDescription>
            <span className="text-green-600 dark:text-green-400">↗</span>
          </div>
          <CardTitle className="text-3xl text-primary">94.5%</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-green-600 text-xs dark:text-green-400">
            +2.5% from last month
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Present Days</CardDescription>
          <CardTitle className="text-3xl">18/22</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">81.8% attendance rate</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Avg Check-in Time</CardDescription>
          <CardTitle className="text-3xl">8:52 AM</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-green-600 text-xs dark:text-green-400">
            Within grace period
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>On-time Rate</CardDescription>
          <CardTitle className="text-3xl">90%</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">Last 30 days</p>
        </CardContent>
      </Card>
    </div>
  );
}
