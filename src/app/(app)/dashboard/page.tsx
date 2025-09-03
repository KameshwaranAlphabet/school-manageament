
import { getAnnouncements } from "@/lib/announcements";
import { getAttendanceSummary } from "@/lib/attendance";
import { getEvents } from "@/lib/events";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { endOfDay } from "date-fns";

export default async function DashboardPage() {
  const [announcements, events, attendanceSummary] = await Promise.all([
    getAnnouncements(),
    getEvents(),
    getAttendanceSummary(new Date(), endOfDay(new Date())),
  ]);

  return <DashboardClient 
    announcements={announcements}
    events={events}
    attendanceSummary={attendanceSummary}
  />;
}
