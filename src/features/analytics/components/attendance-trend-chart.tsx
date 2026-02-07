import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Chart03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const sixMonthTrends = [
  { month: "Sep", score: 92, present: 20, late: 2, absent: 0 },
  { month: "Oct", score: 88, present: 18, late: 3, absent: 1 },
  { month: "Nov", score: 95, present: 21, late: 1, absent: 0 },
  { month: "Dec", score: 90, present: 19, late: 2, absent: 1 },
  { month: "Jan", score: 93, present: 20, late: 1, absent: 1 },
  { month: "Feb", score: 94.5, present: 18, late: 2, absent: 2 },
];

export function AttendanceTrendChart() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <HugeiconsIcon className="size-5 text-primary" icon={Chart03Icon} />
          <div>
            <CardTitle>Attendance Score Trend</CardTitle>
            <CardDescription>
              Performance over the last 6 months
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer height={300} width="100%">
          <AreaChart data={sixMonthTrends}>
            <defs>
              <linearGradient id="colorScore" x1="0" x2="0" y1="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="hsl(var(--primary))"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="hsl(var(--primary))"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              fontSize={12}
              stroke="hsl(var(--muted-foreground))"
            />
            <YAxis
              domain={[0, 100]}
              fontSize={12}
              stroke="hsl(var(--muted-foreground))"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
            />
            <Area
              dataKey="score"
              fill="url(#colorScore)"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              type="monotone"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
