import { cn } from "@/shared/lib/utils";

type ProgressIndicatorProps = {
  currentStep: number;
  totalSteps: number;
};

export function ProgressIndicator({
  currentStep,
  totalSteps,
}: ProgressIndicatorProps) {
  return (
    <div className="flex justify-between">
      {Array.from({ length: totalSteps }).map((_, index) => {
        const step = index + 1;
        return (
          <div className="flex flex-1 items-center" key={step}>
            <div
              className={cn(
                "flex size-10 items-center justify-center rounded-full font-semibold transition-all",
                currentStep >= step
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {step}
            </div>
            {step < totalSteps && (
              <div
                className={cn(
                  "mx-2 h-1 flex-1 transition-all",
                  currentStep > step ? "bg-primary" : "bg-muted"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
