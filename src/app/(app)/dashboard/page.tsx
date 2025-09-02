"use client"

import { useAuth } from "@/hooks/use-auth";
import { AdminDashboardWrapper } from "@/components/dashboard/admin-dashboard-wrapper";
import { StaffDashboard } from "@/components/dashboard/staff-dashboard";
import { StudentDashboard } from "@/components/dashboard/student-dashboard";
import { ParentDashboard } from "@/components/dashboard/parent-dashboard";

export default function DashboardPage() {
  const { user } = useAuth();

  const renderDashboard = () => {
    switch (user?.role) {
      case "admin":
        return <AdminDashboardWrapper />;
      case "staff":
        return <StaffDashboard />;
      case "student":
        return <StudentDashboard />;
      case "parent":
        return <ParentDashboard />;
      default:
        return <div>Loading dashboard...</div>;
    }
  };

  return <>{renderDashboard()}</>;
}
