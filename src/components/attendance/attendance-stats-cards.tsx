
"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { UserCheck, UserX, Clock, Annoyed } from 'lucide-react';
import type { AttendanceStatus } from '@/types';

interface AttendanceStatsCardsProps {
    summary: Record<string, number>;
    loading: boolean;
    onCardClick: (status: AttendanceStatus) => void;
}

export function AttendanceStatsCards({ summary, loading, onCardClick }: AttendanceStatsCardsProps) {
    
    const totalStudents = Object.values(summary).reduce((sum, val) => sum + val, 0);

    const stats: { title: string, value: number, icon: React.ElementType, color: string, status: AttendanceStatus }[] = [
        { title: "Present", value: summary.present ?? 0, icon: UserCheck, color: "text-green-500", status: 'present' },
        { title: "Absent", value: summary.absent ?? 0, icon: UserX, color: "text-red-500", status: 'absent' },
        { title: "Late", value: summary.late ?? 0, icon: Clock, color: "text-yellow-500", status: 'late' },
        { title: "Early Exit", value: summary.early_exit ?? 0, icon: Annoyed, color: "text-orange-500", status: 'early_exit' },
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
                <Card 
                    key={stat.title}
                    className="cursor-pointer hover:border-primary/50 transition-colors"
                    onClick={() => onCardClick(stat.status)}
                >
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
