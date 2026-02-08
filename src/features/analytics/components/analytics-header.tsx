import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";

type AnalyticsHeaderProps = {
  months: number;
  onMonthsChange: (months: number) => void;
};

const MONTH_OPTIONS = [
  { value: "1", label: "Last Month" },
  { value: "3", label: "Last 3 Months" },
  { value: "6", label: "Last 6 Months" },
  { value: "12", label: "Last Year" },
];

export function AnalyticsHeader({
  months,
  onMonthsChange,
}: AnalyticsHeaderProps) {
  return (
    <div className="flex items-start justify-between">
      <div>
        <h1 className="font-bold text-3xl">Analytics Dashboard</h1>
        <p className="text-muted-foreground">
          Detailed insights into your attendance patterns
        </p>
      </div>
      <Select
        onValueChange={(v) => onMonthsChange(Number(v))}
        value={String(months)}
      >
        <SelectTrigger className="w-45">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {MONTH_OPTIONS.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
