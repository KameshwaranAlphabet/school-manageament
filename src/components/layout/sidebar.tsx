"use client";

import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Logo } from "@/components/logo";
import { useAuth } from "@/hooks/use-auth";
import type { Role } from "@/types";
import {
  LayoutDashboard,
  Calendar,
  Users,
  Settings,
  BookOpen,
  GraduationCap as StudentIcon,
} from "lucide-react";
import Link from "next/link";

interface NavItem {
  href: string;
  icon: React.ElementType;
  label: string;
  roles: Role[];
}

const navItems: NavItem[] = [
  {
    href: "/dashboard",
    icon: LayoutDashboard,
    label: "Dashboard",
    roles: ["admin", "staff", "student"],
  },
  {
    href: "/calendar",
    icon: Calendar,
    label: "Calendar",
    roles: ["admin", "staff", "student"],
  },
  {
    href: "/courses",
    icon: BookOpen,
    label: "Courses",
    roles: ["staff", "student"],
  },
  {
    href: "/students",
    icon: StudentIcon,
    label: "Students",
    roles: ["admin", "staff"],
  },
  {
    href: "/users",
    icon: Users,
    label: "User Management",
    roles: ["admin"],
  },
  {
    href: "/settings",
    icon: Settings,
    label: "Settings",
    roles: ["admin"],
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const accessibleNavItems = user
    ? navItems.filter((item) => item.roles.includes(user.role))
    : [];

  return (
    <Sidebar>
      <SidebarHeader className="flex items-center justify-between p-4">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
          <Logo className="h-6 w-6 text-primary" />
          <span className="font-headline text-lg group-data-[collapsible=icon]:hidden">
            Alphabet Hub
          </span>
        </Link>
        <div className="hidden md:block">
            <SidebarTrigger />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {accessibleNavItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href} legacyBehavior passHref>
                <SidebarMenuButton
                  isActive={pathname.startsWith(item.href)}
                  tooltip={item.label}
                  asChild
                >
                  <a>
                    <item.icon />
                    <span>{item.label}</span>
                  </a>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        {/* Can add elements to footer here */}
      </SidebarFooter>
    </Sidebar>
  );
}
