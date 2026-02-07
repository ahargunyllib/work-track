import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";

export const SummaryCards = () => {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="pb-3">
          <CardDescription>Working Days</CardDescription>
          <CardTitle className="text-3xl">22</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">
            Excluding weekends and holidays
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardDescription>Days Present</CardDescription>
          <CardTitle className="text-3xl text-green-600 dark:text-green-400">
            18
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">81.8% attendance rate</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardDescription>Days Late</CardDescription>
          <CardTitle className="text-3xl text-amber-600 dark:text-amber-400">
            2
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">Total penalty: 2.0%</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardDescription>Final Score</CardDescription>
          <CardTitle className="text-3xl text-primary">94.5%</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="font-medium text-green-600 text-xs dark:text-green-400">
            Excellent performance
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
