import { cn } from "../lib/utils";

export const AppLogo = ({ className }: { className?: number }) => {
  return (
    <div
      className={cn(
        "flex size-8 items-center justify-center rounded-md bg-primary",
        className
      )}
    >
      <span className="font-bold text-primary-foreground text-sm">W</span>
    </div>
  );
};
