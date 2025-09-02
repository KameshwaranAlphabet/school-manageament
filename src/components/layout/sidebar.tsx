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
    <Sidebar className="bg-white border-r border-gray-200 shadow-sm transition-all duration-300 w-64 data-[collapsible=icon]:w-16">
      {/* Header with Logo & Toggle */}
      <SidebarHeader className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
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
        <SidebarTrigger asChild>
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-md p-2 text-gray-500 hover:text-primary hover:bg-gray-100 transition"
            aria-label="Toggle Sidebar"
          >
            {/* Hamburger Icon */}
            <svg
              className="h-5 w-5"
              stroke="currentColor"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </SidebarTrigger>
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
                        : "hover:bg-gray-100 text-gray-700"
                    }`}
                >
                  <Link href={item.href} className="flex items-center gap-3 w-full">
                    <item.icon
                      className={`h-5 w-5 transition-transform duration-200 group-hover:scale-105 ${
                        isActive ? "text-primary" : "text-gray-500"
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
      <SidebarFooter className="px-4 py-3 border-t border-gray-100">
        <div className="text-xs text-gray-400 group-data-[collapsible=icon]:hidden">
          © 2025 MyaLphabet
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
