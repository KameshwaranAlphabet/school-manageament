

import type { Activity, Announcement, SchoolEvent } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import { AnnouncementsCard } from "./announcements-card";
import { AttendanceCard } from "./attendance-card";
import { UpcomingEventsCard } from "./upcoming-events-card";
import { HouseRaceCard } from "./house-race-card";
import { LeaderboardCard } from "./leaderboard-card";
import { TodaysMenuCard } from "./todays-menu-card";

interface AdminDashboardProps {
  announcements: Announcement[];
  events: SchoolEvent[];
  attendanceSummary: Record<string, number>;
}

export function AdminDashboard({ announcements, events, attendanceSummary }: AdminDashboardProps) {
  const { user } = useAuth();
  
  return (
    <div className="p-4 md:p-8">
      <h1 className="mb-4 text-2xl md:text-3xl font-bold tracking-tight">Hi, {user?.name.split(' ')[0]}!</h1>
      <p className="mb-8 text-muted-foreground">Here's the administrative overview of the school.</p>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
            <AttendanceCard summary={attendanceSummary} />
            <UpcomingEventsCard events={events} />
        </div>
        <div className="lg:col-span-1 space-y-6">
            <AnnouncementsCard announcements={announcements} />
            <TodaysMenuCard />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start mt-6">
          <HouseRaceCard />
          <LeaderboardCard />
      </div>
    </div>
  );
}
