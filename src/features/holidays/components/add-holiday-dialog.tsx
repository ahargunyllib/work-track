import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export function AddHolidayDialog() {
  return (
    <Dialog>
      <DialogTrigger>
        <Button>
          <HugeiconsIcon icon={Add01Icon} />
          Add Holiday
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Public Holiday</DialogTitle>
          <DialogDescription>
            Add a company-wide non-working day
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="holidayName">Holiday Name</Label>
            <Input id="holidayName" placeholder="New Year's Day" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="holidayDate">Date</Label>
            <Input id="holidayDate" type="date" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button>Add Holiday</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
