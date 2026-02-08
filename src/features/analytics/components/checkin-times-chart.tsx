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

type CheckInByDay = {
  dayOfWeek: string;
  avgTime: string | null;
};

type CheckinTimesChartProps = {
  data: CheckInByDay[];
};

function timeToDecimal(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h + m / 60;
}

export function CheckinTimesChart({ data }: CheckinTimesChartProps) {
  const chartData = data
    .filter((d) => d.avgTime !== null)
    .map((d) => ({
      day: d.dayOfWeek,
      time: timeToDecimal(d.avgTime as string),
    }));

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
          <BarChart data={chartData}>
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
                const period = hours >= 12 ? "PM" : "AM";
                const h = hours % 12 || 12;
                return `${h}:${minutes.toString().padStart(2, "0")} ${period}`;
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
