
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
import { useAuth } from "@/hooks/use-auth";
import type { Role } from "@/types";
import {
  LayoutDashboard,
  Calendar,
  Users,
  Megaphone,
  PanelLeft,
  Salad,
  BookOpen,
  MessageSquare,
  Swords,
  BookMarked,
  CheckSquare,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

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
    roles: ["admin", "staff", "student", "parent"],
  },
  {
    href: "/announcements",
    icon: Megaphone,
    label: "Announcements",
    roles: ["admin", "staff", "student", "parent"],
  },
  {
    href: "/calendar",
    icon: Calendar,
    label: "Calendar",
    roles: ["admin", "staff", "student", "parent"],
  },
   {
    href: "/attendance",
    icon: CheckSquare,
    label: "Attendance",
    roles: ["admin", "staff", "student", "parent"],
  },
  {
    href: "/cafeteria",
    icon: Salad,
    label: "Cafeteria",
    roles: ["admin", "staff", "student", "parent"],
  },
   {
    href: "/messages",
    icon: MessageSquare,
    label: "Messages",
    roles: ["admin", "staff", "parent", "student"],
  },
  {
    href: "/my-classes",
    icon: BookOpen,
    label: "My Classes",
    roles: ["staff", "student"],
  },
  {
    href: "/houses",
    icon: Swords,
    label: "Houses",
    roles: ["admin", "staff", "student", "parent"],
  },
  {
    href: "/policies",
    icon: BookMarked,
    label: "School Policies",
    roles: ["admin", "staff", "student", "parent"],
  },
  {
    href: "/users",
    icon: Users,
    label: "School Setup",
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
      {/* Header with Logo & Toggle */}
      <SidebarHeader className="flex items-center justify-between px-4 py-3 border-b">
        <Link href="/dashboard" className="flex items-center gap-2">
          {/* Logo image only (4:1 ratio logo) */}
          <div className="w-[120px] group-data-[collapsible=icon]:w-10 transition-all duration-300">
            <Image
              src="https://www.myalphabet.school/static/media/alphabet-logo.21fc2646e59947790315.png"
              alt="MyaLphabet"
              width={120}
              height={30}
              className="object-contain w-full h-auto"
              priority
            />
          </div>
        </Link>

        {/* Sidebar Toggle Button */}
        <SidebarTrigger />
      </SidebarHeader>

      {/* Sidebar Navigation */}
      <SidebarContent className="px-3">
        <SidebarMenu>
          {accessibleNavItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <SidebarMenuItem key={item.href} className="my-1">
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  tooltip={item.label}
                  className={`group flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors duration-200
                    ${
                      isActive
                        ? "bg-primary/10 text-primary font-semibold"
                        : "hover:bg-accent text-foreground/70"
                    }`}
                >
                  <Link href={item.href} className="flex items-center gap-3 w-full">
                    <item.icon
                      className={`h-5 w-5 transition-transform duration-200 group-hover:scale-105 ${
                        isActive ? "text-primary" : "text-muted-foreground"
                      }`}
                    />
                    <span className="text-sm font-medium group-data-[collapsible=icon]:hidden">
                      {item.label}
                    </span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter className="px-4 py-3 border-t">
        <div className="text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
          MyaLphabet is the application designed and developed by the aLphabet
          internationaL schooL. All rights reserved.
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
