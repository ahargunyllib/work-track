import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Calendar02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const avgCheckInTimes = [
  { day: "Mon", time: 8.75 },
  { day: "Tue", time: 8.85 },
  { day: "Wed", time: 8.67 },
  { day: "Thu", time: 8.92 },
  { day: "Fri", time: 8.58 },
];

export function CheckinTimesChart() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <HugeiconsIcon
            className="size-5 text-primary"
            icon={Calendar02Icon}
          />
          <div>
            <CardTitle>Average Check-in Time</CardTitle>
            <CardDescription>By day of the week</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer height={300} width="100%">
          <BarChart data={avgCheckInTimes}>
            <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
            <XAxis
              dataKey="day"
              fontSize={12}
              stroke="hsl(var(--muted-foreground))"
            />
            <YAxis
              domain={[8, 10]}
              fontSize={12}
              stroke="hsl(var(--muted-foreground))"
              tickFormatter={(value) => `${value}:00`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
              formatter={(value: number) => {
                const hours = Math.floor(value);
                const minutes = Math.round((value - hours) * 60);
                return `${hours}:${minutes.toString().padStart(2, "0")} AM`;
              }}
            />
            <Bar
              dataKey="time"
              fill="hsl(var(--chart-2))"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
