
"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Skeleton } from '../ui/skeleton';

type TimeRange = 'today' | 'week' | 'month';

interface AttendanceTrendChartProps {
    trendData: { date: string, present: number, absent: number, late: number, early_exit: number }[];
    loading: boolean;
    timeRange: TimeRange;
}

const titles: Record<TimeRange, { title: string, description: string }> = {
    today: { title: "Today's Attendance", description: "Hourly breakdown of attendance today." },
    week: { title: "Weekly Attendance Trend", description: "A summary of attendance over the last 7 days." },
    month: { title: "Monthly Attendance Trend", description: "A summary of attendance records this month." },
}

export function AttendanceTrendChart({ trendData, loading, timeRange }: AttendanceTrendChartProps) {
    if (loading) {
        return (
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-[350px] w-full" />
                </CardContent>
            </Card>
        )
    }
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>{titles[timeRange].title}</CardTitle>
                <CardDescription>{titles[timeRange].description}</CardDescription>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip 
                            contentStyle={{ 
                                background: 'hsl(var(--background))', 
                                border: '1px solid hsl(var(--border))', 
                                borderRadius: 'var(--radius)' 
                            }} 
                        />
                        <Legend iconType="circle" />
                        <Bar dataKey="present" stackId="a" fill="hsl(var(--chart-1))" name="Present" />
                        <Bar dataKey="late" stackId="a" fill="hsl(var(--chart-3))" name="Late" />
                        <Bar dataKey="early_exit" stackId="a" fill="hsl(var(--chart-4))" name="Early Exit" />
                        <Bar dataKey="absent" stackId="a" fill="hsl(var(--chart-2))" name="Absent" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}
