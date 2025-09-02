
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
  BookOpen,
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
    <Sidebar>
      <SidebarHeader className="flex items-center justify-between p-4">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
           <Image
              src="https://www.myalphabet.school/static/media/alphabet-logo.21fc2646e59947790315.png"
              alt="MyaLphabet"
              width={32}
              height={32}
              className="h-8 w-8 text-primary"
            />
          <span className="font-headline text-lg group-data-[collapsible=icon]:hidden">
            MyaLphabet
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
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.href)}
                tooltip={item.label}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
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
