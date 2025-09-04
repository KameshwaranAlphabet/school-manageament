
"use client";

import { useState, useEffect } from 'react';
import type { User, LeaveRequest, AttendanceStatus, AttendanceRecord, SchoolClass } from '@/types';
import { getAttendanceSummary, getAttendanceTrend, getLeaveRequests, approveLeave, rejectLeave, getDetailedAttendanceByStatus } from '@/lib/attendance';
import { getClasses } from '@/lib/classes';
import { AttendanceStatsCards } from './attendance-stats-cards';
import { AttendanceTrendChart } from './attendance-trend-chart';
import { LeaveManager } from './leave-manager';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { subDays, startOfMonth, endOfDay } from 'date-fns';
import { ClasswiseAttendanceDialog } from './classwise-attendance-dialog';

type TimeRange = 'today' | 'week' | 'month';

interface AdminAttendanceViewProps {
    allUsers: User[];
    initialLeaveRequests: LeaveRequest[];
}

export function AdminAttendanceView({ allUsers, initialLeaveRequests }: AdminAttendanceViewProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [summary, setSummary] = useState<Record<string, number>>({});
    const [trend, setTrend] = useState<{ date: string, present: number, absent: number, late: number, early_exit: number }[]>([]);
    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(initialLeaveRequests);
    const [allClasses, setAllClasses] = useState<SchoolClass[]>([]);
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState<TimeRange>('week');
    
    // State for the dialog
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState<AttendanceStatus | null>(null);
    const [detailedRecords, setDetailedRecords] = useState<AttendanceRecord[]>([]);
    const [dialogDate, setDialogDate] = useState<Date>(new Date());

    const fetchData = async (range: TimeRange) => {
        setLoading(true);
        const today = new Date();
        let startDate: Date;
        let endDate = endOfDay(today);

        switch(range) {
            case 'today':
                startDate = today;
                break;
            case 'week':
                startDate = subDays(today, 6);
                break;
            case 'month':
                startDate = startOfMonth(today);
                break;
        }

        const [summaryData, trendData, requestsData, classesData] = await Promise.all([
            getAttendanceSummary(startDate, endDate),
            getAttendanceTrend(startDate, endDate),
            getLeaveRequests(),
            getClasses()
        ]);
        
        setSummary(summaryData);
        setTrend(trendData);
        setLeaveRequests(requestsData);
        setAllClasses(classesData);
        setDialogDate(endDate); // The date for the dialog is always the end of the range
        setLoading(false);
    };

    useEffect(() => {
        fetchData(timeRange);
    }, [timeRange]);

    const handleApproveLeave = async (requestId: string) => {
        if(!user) return;
        try {
            await approveLeave(requestId, user.id);
            toast({
                title: "Leave Approved",
                description: `The leave request has been approved.`,
            });
            fetchData(timeRange); // Refresh all data
        } catch(error) {
            toast({
                variant: 'destructive',
                title: "Approval Failed",
                description: "Could not approve the leave request. Please try again."
            })
        }
    }

    const handleRejectLeave = async (requestId: string) => {
        if(!user) return;
        try {
            await rejectLeave(requestId, user.id);
            toast({
                title: "Leave Rejected",
                description: `The leave request has been rejected.`,
            });
            fetchData(timeRange); // Refresh all data
        } catch(error) {
             toast({
                variant: 'destructive',
                title: "Rejection Failed",
                description: "Could not reject the leave request. Please try again."
            })
        }
    }
    
    const handleStatCardClick = async (status: AttendanceStatus) => {
        setSelectedStatus(status);
        setIsDialogOpen(true);
        const records = await getDetailedAttendanceByStatus(dialogDate, status);
        setDetailedRecords(records);
    }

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
                                timeRange === option.value && "shadow-sm bg-background text-primary-foreground hover:bg-background/90"
                            )}
                        >
                            {option.label}
                        </Button>
                    ))}
                </div>
            </div>
            <AttendanceStatsCards summary={summary} loading={loading} onCardClick={handleStatCardClick} />
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3">
                    <AttendanceTrendChart trendData={trend} loading={loading} timeRange={timeRange} />
                </div>
                <div className="lg:col-span-2">
                    <LeaveManager 
                        requests={leaveRequests} 
                        allUsers={allUsers} 
                        onApprove={handleApproveLeave}
                        onReject={handleRejectLeave}
                        loading={loading} 
                    />
                </div>
            </div>

            {selectedStatus && (
                <ClasswiseAttendanceDialog
                    isOpen={isDialogOpen}
                    onClose={() => setIsDialogOpen(false)}
                    status={selectedStatus}
                    date={dialogDate}
                    records={detailedRecords}
                    allUsers={allUsers}
                    allClasses={allClasses}
                />
            )}
        </div>
    );
}
