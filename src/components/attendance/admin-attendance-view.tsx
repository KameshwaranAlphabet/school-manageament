
"use client";

import { useState, useEffect } from 'react';
import type { User, AttendanceDispute } from '@/types';
import { getDailyAttendanceSummary, getWeeklyAttendanceTrend, getAttendanceDisputes, resolveDispute } from '@/lib/attendance';
import { AttendanceStatsCards } from './attendance-stats-cards';
import { AttendanceTrendChart } from './attendance-trend-chart';
import { DisputeManager } from './dispute-manager';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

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

    const fetchData = async () => {
        setLoading(true);
        const [summaryData, trendData, disputesData] = await Promise.all([
            getDailyAttendanceSummary(new Date()),
            getWeeklyAttendanceTrend(new Date()),
            getAttendanceDisputes()
        ]);
        setSummary(summaryData);
        setTrend(trendData);
        setDisputes(disputesData);
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleResolveDispute = async (disputeId: string, status: 'approved' | 'rejected') => {
        if (!user) return;
        try {
            await resolveDispute(disputeId, status, user.id);
            toast({
                title: "Dispute Resolved",
                description: `The dispute has been ${status}.`,
            });
            fetchData(); // Refresh all data
        } catch (error) {
            toast({
                variant: 'destructive',
                title: "Resolution Failed",
                description: "Could not resolve the dispute. Please try again."
            })
        }
    };

    return (
        <div className="space-y-6">
            <AttendanceStatsCards summary={summary} loading={loading} />
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3">
                    <AttendanceTrendChart trendData={trend} loading={loading} />
                </div>
                <div className="lg:col-span-2">
                    <DisputeManager disputes={disputes} allUsers={allUsers} onResolve={handleResolveDispute} loading={loading} />
                </div>
            </div>
            {/* Future components for holidays, excused absences etc can go here */}
        </div>
    );
}
