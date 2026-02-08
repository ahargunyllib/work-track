import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

type WorkScheduleStepProps = {
  data?: {
    workStartTime: string;
    gracePeriodMinutes: number;
    workEndTime: string;
  };
  onChange?: (field: string, value: string | number) => void;
};

export function WorkScheduleStep({ data, onChange }: WorkScheduleStepProps) {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="workStartTime">Work Start Time</Label>
        <Input
          id="workStartTime"
          onChange={(e) => onChange?.("workStartTime", e.target.value)}
          type="time"
          value={data?.workStartTime || ""}
        />
        <p className="text-muted-foreground text-xs">
          When your workday officially begins
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="gracePeriod">Grace Period (minutes)</Label>
        <Input
          id="gracePeriod"
          max="60"
          min="0"
          onChange={(e) =>
            onChange?.(
              "gracePeriodMinutes",
              Number.parseInt(e.target.value, 10)
            )
          }
          type="number"
          value={data?.gracePeriodMinutes || 0}
        />
        <p className="text-muted-foreground text-xs">
          Late tolerance window without penalties
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="endOfDay">End of Day Cutoff</Label>
        <Input
          id="endOfDay"
          onChange={(e) => onChange?.("workEndTime", e.target.value)}
          type="time"
          value={data?.workEndTime || ""}
        />
        <p className="text-muted-foreground text-xs">
          When the system marks absent employees
        </p>
      </div>
    </>
  );
}
