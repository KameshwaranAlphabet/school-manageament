
"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { UserCheck, UserX, Clock, Annoyed, User as UserIcon } from 'lucide-react';

interface AttendanceStatsCardsProps {
    summary: Record<string, number>;
    loading: boolean;
}

export function AttendanceStatsCards({ summary, loading }: AttendanceStatsCardsProps) {
    
    const totalStudents = Object.values(summary).reduce((sum, val) => sum + val, 0);

    const stats = [
        { title: "Present", value: summary.present ?? 0, icon: UserCheck, color: "text-green-500" },
        { title: "Absent", value: summary.absent ?? 0, icon: UserX, color: "text-red-500" },
        { title: "Late", value: summary.late ?? 0, icon: Clock, color: "text-yellow-500" },
        { title: "Early Exit", value: summary.early_exit ?? 0, icon: Annoyed, color: "text-orange-500" },
    ];
    
    if (loading) {
        return (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                 {[...Array(4)].map((_, i) => (
                    <Card key={i}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <Skeleton className="h-5 w-20" />
                            <Skeleton className="h-6 w-6" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-8 w-12" />
                            <Skeleton className="h-4 w-32 mt-1" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        )
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {stats.map(stat => (
                <Card key={stat.title}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                        <stat.icon className={`h-5 w-5 ${stat.color}`} />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stat.value}</div>
                        <p className="text-xs text-muted-foreground">
                            {totalStudents > 0 ? ((stat.value / totalStudents) * 100).toFixed(1) : 0}% of total marked
                        </p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
