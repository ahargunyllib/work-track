import { AppLogo } from "@/shared/components/app-logo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarProvider,
  SidebarTrigger,
} from "@/shared/components/ui/sidebar";
import UserMenu from "@/shared/components/user-menu";
import { authClient } from "@/shared/lib/auth/client";
import {
  authMiddleware,
  requireCompanyMiddleware,
} from "@/shared/middlewares/auth";
import {
  Analytics03Icon,
  ApartmentIcon,
  HomeIcon,
  LogoutIcon,
  PartyIcon,
  UserMultipleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  createFileRoute,
  Link,
  Outlet,
  redirect,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard")({
  component: RouteComponent,
  server: {
    middleware: [authMiddleware, requireCompanyMiddleware],
  },
  loader: ({ location }) => {
    if (
      location.pathname === "/dashboard" ||
      location.pathname === "/dashboard/"
    ) {
      redirect({
        to: "/dashboard/home",
        throw: true,
      });
    }
  },
});

function RouteComponent() {
  const {
    location: { pathname },
  } = useRouterState();
  const navigate = useNavigate();
  const { data } = authClient.useSession();

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="flex h-16 justify-center border-b">
          <Link className="flex items-center gap-2 font-bold text-xl" to="/">
            <AppLogo />
            <span>Work Track</span>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              {[
                {
                  label: "Home",
                  to: "/dashboard/home",
                  icon: HomeIcon,
                  roles: ["employee", "manager"],
                },
                {
                  label: "Analytics",
                  to: "/dashboard/analytics",
                  icon: Analytics03Icon,
                  roles: ["manager"],
                },
                {
                  label: "Company",
                  to: "/dashboard/company",
                  icon: ApartmentIcon,
                  roles: ["manager"],
                },
                {
                  label: "Employees",
                  to: "/dashboard/employees",
                  icon: UserMultipleIcon,
                  roles: ["manager"],
                },
                {
                  label: "Holidays",
                  to: "/dashboard/holidays",
                  icon: PartyIcon,
                  roles: ["manager", "employee"],
                },
              ].map((item) => {
                if (!data?.user) {
                  return <SidebarMenuSkeleton key={item.to} />;
                }

                if (!item.roles.includes(data.user.role)) {
                  return null;
                }

                const Icon = item.icon;
                return (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton
                      isActive={pathname.startsWith(item.to)}
                      render={<Link preload="render" to={item.to} />}
                      size="lg"
                    >
                      <HugeiconsIcon icon={Icon} /> {item.label}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => {
                  authClient.signOut({
                    fetchOptions: {
                      onSuccess: () => {
                        navigate({
                          to: "/",
                        });
                      },
                    },
                  });
                }}
                size="lg"
              >
                <HugeiconsIcon icon={LogoutIcon} /> Logout
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="[--header-height:4rem]">
        <header className="sticky top-0 flex h-(--header-height) shrink-0 items-center justify-between gap-2 border-b bg-background px-4">
          <div className="flex flex-1 flex-row items-center gap-2">
            <SidebarTrigger className="size-9" />
          </div>
          <UserMenu />
        </header>
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  );
}
