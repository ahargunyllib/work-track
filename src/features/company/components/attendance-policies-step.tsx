import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

export function AttendancePoliciesStep() {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="penaltyRate">Late Penalty Rate (% per 10 min)</Label>
        <Input id="penaltyRate" min="0" step="0.1" type="number" />
        <p className="text-muted-foreground text-xs">
          Penalty deduction percentage for every 10 minutes late
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="sickLeave">Sick Leave Retroactive Window (days)</Label>
        <Input id="sickLeave" max="30" min="1" type="number" />
        <p className="text-muted-foreground text-xs">
          How many days back employees can request sick leave
        </p>
      </div>

      <div className="rounded-lg bg-muted p-4">
        <h4 className="mb-2 font-semibold">Summary</h4>
        <dl className="space-y-1 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Company:</dt>
            <dd className="font-medium">—</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Country:</dt>
            <dd className="font-medium">—</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Work Starts:</dt>
            <dd className="font-medium">—</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Grace Period:</dt>
            <dd className="font-medium">—</dd>
          </div>
        </dl>
      </div>
    </>
  );
}
