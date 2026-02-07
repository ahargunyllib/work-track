import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

export function WorkScheduleStep() {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="workStartTime">Work Start Time</Label>
        <Input id="workStartTime" type="time" />
        <p className="text-muted-foreground text-xs">
          When your workday officially begins
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="gracePeriod">Grace Period (minutes)</Label>
        <Input id="gracePeriod" max="60" min="0" type="number" />
        <p className="text-muted-foreground text-xs">
          Late tolerance window without penalties
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="endOfDay">End of Day Cutoff</Label>
        <Input id="endOfDay" type="time" />
        <p className="text-muted-foreground text-xs">
          When the system marks absent employees
        </p>
      </div>
    </>
  );
}
