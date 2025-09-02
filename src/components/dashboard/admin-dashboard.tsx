import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Calendar, BookOpen, BarChart } from "lucide-react";

const stats = [
    { title: "Total Users", value: "1,254", icon: Users },
    { title: "Upcoming Events", value: "32", icon: Calendar },
    { title: "Active Classes", value: "58", icon: BookOpen },
    { title: "New Signups (Month)", value: "120", icon: BarChart },
];

export function AdminDashboard() {
  return (
    <div className="p-4 md:p-8">
      <h1 className="mb-4 text-3xl font-bold tracking-tight">Admin Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">+20.1% from last month</p>
            </CardContent>
          </Card>
        ))}
      </div>
       <div className="mt-8">
            <Card>
                <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>Activity feed coming soon...</p>
                </CardContent>
            </Card>
       </div>
    </div>
  );
}
