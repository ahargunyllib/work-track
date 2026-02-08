import {
  HeadContent,
  Link,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";

import type { TRPCRouter } from "@/server/trpc/routers";
import Providers from "@/shared/components/providers";
import globalsCss from "@/shared/styles/globals.css?url";
import type { QueryClient } from "@tanstack/react-query";
import type { TRPCOptionsProxy } from "@trpc/tanstack-react-query";

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
  trpc: TRPCOptionsProxy<TRPCRouter>;
}>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "WorkTrack — Employee Attendance Management",
      },
      {
        name: "description",
        content:
          "Multi-tenant employee attendance management system. Track check-ins, monitor late arrivals, and generate monthly reports for your team.",
      },
      {
        property: "og:title",
        content: "WorkTrack — Employee Attendance Management",
      },
      {
        property: "og:description",
        content:
          "Track attendance across hybrid work environments with automated late detection, analytics, and monthly reports.",
      },
      {
        property: "og:type",
        content: "website",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: globalsCss,
      },
    ],
  }),

  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
  shellComponent: ShellComponent,
});

function ShellComponent({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <Providers>{children}</Providers>
        <Scripts />
      </body>
    </html>
  );
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="font-medium text-muted-foreground text-sm uppercase tracking-widest">
        404
      </p>
      <h1 className="font-semibold text-2xl">Page not found</h1>
      <p className="max-w-sm text-muted-foreground text-sm">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        className="text-primary text-sm underline-offset-4 hover:text-primary/80 hover:underline"
        to="/"
      >
        Go back home
      </Link>
    </div>
  );
}

function ErrorComponent({ error }: { error: Error }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="font-medium text-destructive text-sm uppercase tracking-widest">
        Error
      </p>
      <h1 className="font-semibold text-2xl">Something went wrong</h1>
      <p className="max-w-sm text-muted-foreground text-sm">
        {error.message || "An unexpected error occurred. Please try again."}
      </p>
      <button
        className="text-primary text-sm underline-offset-4 hover:text-primary/80 hover:underline"
        onClick={() => window.location.reload()}
        type="button"
      >
        Reload page
      </button>
    </div>
  );
}
