import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/shared/components/ui/empty";
import { useTRPC } from "@/shared/lib/trpc";
import { Calendar03Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authClient } from "../../../shared/lib/auth/client";
import { AddHolidayDialog } from "./add-holiday-dialog";

export const PublicHolidayCard = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { data } = authClient.useSession();

  const { data: holidays, isLoading } = useQuery(
    trpc.nonWorkingDay.listPublicHolidays.queryOptions({})
  );

  const deleteHolidayMutation = useMutation(
    trpc.nonWorkingDay.deletePublicHoliday.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries(
          trpc.nonWorkingDay.listPublicHolidays.queryFilter()
        );
      },
    })
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Company Holidays</CardTitle>
            <CardDescription>
              Days when attendance is not required
            </CardDescription>
          </div>
          {data?.user?.role === "manager" && <AddHolidayDialog />}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-muted-foreground text-sm">Loading holidays...</p>
        ) : (
          <div className="space-y-3">
            {holidays?.length === 0 && (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <HugeiconsIcon icon={Calendar03Icon} />
                  </EmptyMedia>
                  <EmptyTitle>No holidays yet</EmptyTitle>
                  <EmptyDescription>
                    Add company-wide non-working days using the button above.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
            {holidays?.map((holiday) => (
              <div
                className="flex items-center justify-between rounded-lg border bg-card p-4 transition-colors hover:bg-accent/50"
                key={holiday.id}
              >
                <div className="flex items-center gap-4">
                  <div className="flex size-14 items-center justify-center rounded-lg bg-primary/10">
                    <HugeiconsIcon
                      className="size-6 text-primary"
                      icon={Calendar03Icon}
                    />
                  </div>
                  <div>
                    <p className="font-semibold">{holiday.reason}</p>
                    <p className="text-muted-foreground text-sm">
                      {new Date(holiday.startDate).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
                {data?.user?.role === "manager" && (
                  <Button
                    disabled={deleteHolidayMutation.isPending}
                    onClick={() =>
                      deleteHolidayMutation.mutate({ id: holiday.id })
                    }
                    size="icon"
                    variant="ghost"
                  >
                    <HugeiconsIcon
                      className="text-destructive"
                      icon={Delete02Icon}
                    />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
