
"use client";

import type { Announcement, SchoolEvent } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { StaffDashboard } from "@/components/dashboard/staff-dashboard";
import { StudentDashboard } from "@/components/dashboard/student-dashboard";
import { ParentDashboard } from "@/components/dashboard/parent-dashboard";

interface DashboardClientProps {
  announcements: Announcement[];
  events: SchoolEvent[];
  attendanceSummary: Record<string, number>;
}

export function DashboardClient({ announcements, events, attendanceSummary }: DashboardClientProps) {
  const { user } = useAuth();

  const renderDashboard = () => {
    switch (user?.role) {
      case "admin":
        return <AdminDashboard 
          announcements={announcements}
          events={events}
          attendanceSummary={attendanceSummary}
        />;
      case "staff":
        return <StaffDashboard announcements={announcements} events={events} />;
      case "student":
        return <StudentDashboard announcements={announcements} events={events} />;
      case "parent":
        return <ParentDashboard announcements={announcements} events={events} />;
      default:
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
        );
    }
  };

  return <>{renderDashboard()}</>;
}
