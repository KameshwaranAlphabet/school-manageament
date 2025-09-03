
"use client";

import type { AttendanceStatus } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { CheckSquare, UserCheck, UserX, Clock, Annoyed } from 'lucide-react';
import { Button } from '../ui/button';
import Link from 'next/link';

interface AttendanceCardProps {
    summary: Record<string, number>;
}

const StatDisplay = ({ icon: Icon, label, value, color }: { icon: React.ElementType, label: string, value: number, color: string }) => (
    <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
        <div className="flex items-center gap-3">
            <Icon className={`h-6 w-6 ${color}`} />
            <span className="font-medium">{label}</span>
        </div>
        <span className="text-2xl font-bold">{value}</span>
    </div>
);


export function AttendanceCard({ summary }: AttendanceCardProps) {
    const stats = [
        { label: "Present", value: summary.present ?? 0, icon: UserCheck, color: "text-green-500" },
        { label: "Absent", value: summary.absent ?? 0, icon: UserX, color: "text-red-500" },
        { label: "Late", value: summary.late ?? 0, icon: Clock, color: "text-yellow-500" },
        { label: "Early Exit", value: summary.early_exit ?? 0, icon: Annoyed, color: "text-orange-500" },
    ];
    
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                    <CheckSquare className="h-5 w-5 text-primary" />
                    Today's Attendance
                </CardTitle>
                <CardDescription>A real-time overview of student attendance.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {stats.map(stat => <StatDisplay key={stat.label} {...stat} />)}
                </div>
                <Button asChild className="w-full" variant="secondary">
                    <Link href="/attendance">Go to Attendance Module</Link>
                </Button>
            </CardContent>
        </Card>
    );
}
