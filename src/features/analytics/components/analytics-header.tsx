import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";

export function AnalyticsHeader() {
  return (
    <div className="flex items-start justify-between">
      <div>
        <h1 className="font-bold text-3xl">Analytics Dashboard</h1>
        <p className="text-muted-foreground">
          Detailed insights into your attendance patterns
        </p>
      </div>
      <Select>
        <SelectTrigger className="w-45">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="1m">Last Month</SelectItem>
          <SelectItem value="3m">Last 3 Months</SelectItem>
          <SelectItem value="6m">Last 6 Months</SelectItem>
          <SelectItem value="1y">Last Year</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
