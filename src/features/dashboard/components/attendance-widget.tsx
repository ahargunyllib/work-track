import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Location01Icon,
  LogoutCircle02Icon,
  Time01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";

export const AttenanceWidget = () => {
  const [checkedIn, setCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );

  const handleCheckIn = () => {
    // Get geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setCheckInTime(new Date().toLocaleTimeString());
          setCheckedIn(true);
          // Will connect to tRPC later
          console.log("Checked in", position.coords);
        },
        (error) => {
          console.error("Location error:", error);
          // Still allow check-in without location
          setCheckInTime(new Date().toLocaleTimeString());
          setCheckedIn(true);
        }
      );
    } else {
      setCheckInTime(new Date().toLocaleTimeString());
      setCheckedIn(true);
    }
  };

  const handleCheckOut = () => {
    // Will connect to tRPC later
    console.log("Checked out");
    setCheckedIn(false);
    setCheckInTime(null);
    setLocation(null);
  };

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
                    {checkInTime}
                  </p>
                </div>
              </div>
              {location && (
                <div className="flex items-center gap-3 text-green-700 text-sm dark:text-green-400">
                  <HugeiconsIcon className="size-4" icon={Location01Icon} />
                  <span>
                    Location captured: {location.lat.toFixed(4)},{" "}
                    {location.lng.toFixed(4)}
                  </span>
                </div>
              )}
            </div>
            <Button
              className="w-full"
              onClick={handleCheckOut}
              size="lg"
              variant="outline"
            >
              <HugeiconsIcon icon={LogoutCircle02Icon} />
              Check Out
            </Button>
          </>
        ) : (
          <Button className="w-full" onClick={handleCheckIn} size="lg">
            <HugeiconsIcon icon={Time01Icon} />
            Check In
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
