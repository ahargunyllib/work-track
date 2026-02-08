import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { useTRPC } from "@/shared/lib/trpc";
import {
  Location01Icon,
  LogoutCircle02Icon,
  Time01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const AttenanceWidget = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery(trpc.attendance.getToday.queryOptions());

  const checkInMutation = useMutation(
    trpc.attendance.checkIn.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries(trpc.attendance.getToday.queryFilter());
      },
    })
  );

  const checkOutMutation = useMutation(
    trpc.attendance.checkOut.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries(trpc.attendance.getToday.queryFilter());
      },
    })
  );

  const handleCheckIn = () => {
    const deviceInfo = navigator.userAgent;
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          checkInMutation.mutate({
            location: {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            },
            deviceInfo,
          });
        },
        () => {
          checkInMutation.mutate({ location: null, deviceInfo });
        }
      );
    } else {
      checkInMutation.mutate({ location: null, deviceInfo });
    }
  };

  const handleCheckOut = () => {
    const deviceInfo = navigator.userAgent;
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          checkOutMutation.mutate({
            location: {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            },
            deviceInfo,
          });
        },
        () => {
          checkOutMutation.mutate({ location: null, deviceInfo });
        }
      );
    } else {
      checkOutMutation.mutate({ location: null, deviceInfo });
    }
  };

  const attendance = data?.attendance;
  const checkedIn = !!attendance?.checkInTime;
  const checkedOut = !!attendance?.checkOutTime;
  const isPending =
    checkInMutation.isPending || checkOutMutation.isPending || isLoading;

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });

  return (
    <Card className="md:col-span-2 lg:col-span-1">
      <CardHeader>
        <CardTitle>Today's Attendance</CardTitle>
        <CardDescription>
          {checkedIn ? "You are checked in" : "Ready to start your day?"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {checkedIn ? (
          <>
            <div className="space-y-3 rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950/20">
              <div className="flex items-center gap-3">
                <HugeiconsIcon
                  className="size-5 text-green-700 dark:text-green-400"
                  icon={Time01Icon}
                />
                <div>
                  <p className="font-medium text-green-700 text-sm dark:text-green-400">
                    Checked in at
                  </p>
                  <p className="font-bold text-green-900 text-xl dark:text-green-100">
                    {formatTime(attendance.checkInTime)}
                  </p>
                </div>
              </div>
              {attendance.status === "late" && (
                <p className="text-amber-700 text-sm dark:text-amber-400">
                  {attendance.lateMinutes} min late · -
                  {attendance.penaltyPercentage}% penalty
                </p>
              )}
              {attendance.checkOutTime && (
                <div className="flex items-center gap-3 text-green-700 text-sm dark:text-green-400">
                  <HugeiconsIcon className="size-4" icon={Location01Icon} />
                  <span>
                    Checked out at {formatTime(attendance.checkOutTime)}
                  </span>
                </div>
              )}
            </div>
            {!checkedOut && (
              <Button
                className="w-full"
                disabled={isPending}
                onClick={handleCheckOut}
                size="lg"
                variant="outline"
              >
                <HugeiconsIcon icon={LogoutCircle02Icon} />
                {checkOutMutation.isPending ? "Checking out..." : "Check Out"}
              </Button>
            )}
          </>
        ) : (
          <Button
            className="w-full"
            disabled={isPending}
            onClick={handleCheckIn}
            size="lg"
          >
            <HugeiconsIcon icon={Time01Icon} />
            {checkInMutation.isPending ? "Checking in..." : "Check In"}
          </Button>
        )}
        {(checkInMutation.isError || checkOutMutation.isError) && (
          <p className="text-destructive text-sm">
            {checkInMutation.error?.message ?? checkOutMutation.error?.message}
          </p>
        )}
        {data && (
          <p className="text-muted-foreground text-xs">
            Work starts {data.workStartTime} · {data.gracePeriodMinutes}min
            grace period
          </p>
        )}
      </CardContent>
    </Card>
  );
};
