
"use client";

import { useState, useEffect } from 'react';
import type { User, AttendanceDispute } from '@/types';
import { getAttendanceSummary, getAttendanceTrend, getAttendanceDisputes, resolveDispute } from '@/lib/attendance';
import { AttendanceStatsCards } from './attendance-stats-cards';
import { AttendanceTrendChart } from './attendance-trend-chart';
import { DisputeManager } from './dispute-manager';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { subDays, startOfMonth } from 'date-fns';

type TimeRange = 'today' | 'week' | 'month';

interface AdminAttendanceViewProps {
    allUsers: User[];
}

export function AdminAttendanceView({ allUsers }: AdminAttendanceViewProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [summary, setSummary] = useState<Record<string, number>>({});
    const [trend, setTrend] = useState<{ date: string, present: number, absent: number, late: number, early_exit: number }[]>([]);
    const [disputes, setDisputes] = useState<AttendanceDispute[]>([]);
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState<TimeRange>('week');

    const fetchData = async (range: TimeRange) => {
        setLoading(true);
        const today = new Date();
        let startDate: Date;
        let trendInterval: 'day' | 'week' = 'day';

        switch(range) {
            case 'today':
                startDate = today;
                break;
            case 'week':
                startDate = subDays(today, 6);
                break;
            case 'month':
                startDate = startOfMonth(today);
                trendInterval = 'week';
                break;
        }

        const [summaryData, trendData, disputesData] = await Promise.all([
            getAttendanceSummary(startDate, today),
            getAttendanceTrend(startDate, today),
            getAttendanceDisputes() // Disputes are always all pending, no need to filter by date
        ]);
        
        setSummary(summaryData);
        setTrend(trendData);
        setDisputes(disputesData);
        setLoading(false);
    };

    useEffect(() => {
        fetchData(timeRange);
    }, [timeRange]);

    const handleResolveDispute = async (disputeId: string, status: 'approved' | 'rejected') => {
        if (!user) return;
        try {
            await resolveDispute(disputeId, status, user.id);
            toast({
                title: "Dispute Resolved",
                description: `The dispute has been ${status}.`,
            });
            fetchData(timeRange); // Refresh all data
        } catch (error) {
            toast({
                variant: 'destructive',
                title: "Resolution Failed",
                description: "Could not resolve the dispute. Please try again."
            })
        }
    };

    const timeRangeOptions: {value: TimeRange, label: string}[] = [
        { value: 'today', label: "Today's Overview" },
        { value: 'week', label: 'This Week' },
        { value: 'month', label: 'This Month' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-end">
                <div className="flex items-center gap-2 p-1 rounded-md bg-muted">
                    {timeRangeOptions.map(option => (
                         <Button 
                            key={option.value}
                            variant={timeRange === option.value ? 'primary' : 'ghost'}
                            onClick={() => setTimeRange(option.value)}
                            className={cn(
                                "h-8 px-3",
                                timeRange === option.value && "shadow-sm bg-background hover:bg-background"
                            )}
                        >
                            {option.label}
                        </Button>
                    ))}
                </div>
            </div>
            <AttendanceStatsCards summary={summary} loading={loading} />
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3">
                    <AttendanceTrendChart trendData={trend} loading={loading} timeRange={timeRange} />
                </div>
                <div className="lg:col-span-2">
                    <DisputeManager disputes={disputes} allUsers={allUsers} onResolve={handleResolveDispute} loading={loading} />
                </div>
            </div>
            {/* Future components for holidays, excused absences etc can go here */}
        </div>
    );
}
