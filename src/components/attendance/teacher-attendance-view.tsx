
"use client";

import React, { useState, useMemo, useTransition } from 'react';
import type { User, SchoolClass, AttendanceRecord, AttendanceStatus, LeaveRequest } from '@/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format, isToday, isSameDay } from 'date-fns';
import { Calendar as CalendarIcon, Loader2, UserCheck, UserX, Clock, Annoyed, Trash2, Plane } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { getAttendanceForClass, markAttendance, clearAttendance, getLeaveRequests } from '@/lib/attendance';
import { useToast } from '@/hooks/use-toast';
import { cn, getUserInitials, getUserColor } from '@/lib/utils';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';

interface TeacherAttendanceViewProps {
    teacher: User;
    allClasses: SchoolClass[];
    allUsers: User[];
    initialLeaveRequests: LeaveRequest[];
}

const statusIcons: Record<AttendanceStatus, React.ReactNode> = {
    present: <UserCheck className="h-5 w-5 text-green-500" />,
    absent: <UserX className="h-5 w-5 text-red-500" />,
    late: <Clock className="h-5 w-5 text-yellow-500" />,
    early_exit: <Annoyed className="h-5 w-5 text-orange-500" />,
    on_leave: <Plane className="h-5 w-5 text-blue-500" />
};
const statusButtons: { status: AttendanceStatus, label: string }[] = [
    { status: 'present', label: 'Present' },
    { status: 'absent', label: 'Absent' },
    { status: 'late', label: 'Late' },
    { status: 'early_exit', label: 'Early Exit' },
];


export function TeacherAttendanceView({ teacher, allClasses, allUsers }: TeacherAttendanceViewProps) {
    const teacherClasses = useMemo(() => allClasses.filter(c => c.teacherId === teacher.id), [allClasses, teacher.id]);
    
    const [selectedClassId, setSelectedClassId] = useState<string | undefined>(teacherClasses[0]?.id);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [attendanceRecords, setAttendanceRecords] = useState<Map<string, AttendanceStatus>>(new Map());
    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();
    
    const students = useMemo(() => {
        if (!selectedClassId) return [];
        const selectedClass = allClasses.find(c => c.id === selectedClassId);
        if (!selectedClass) return [];
        return allUsers.filter(u => selectedClass.studentIds.includes(u.id));
    }, [selectedClassId, allClasses, allUsers]);

    React.useEffect(() => {
        const fetchAttendanceAndLeave = async () => {
            if (selectedClassId && selectedDate) {
                startTransition(async () => {
                    const [records, leaves] = await Promise.all([
                        getAttendanceForClass(selectedClassId, selectedDate),
                        getLeaveRequests('approved')
                    ]);

                    const newRecordsMap = new Map<string, AttendanceStatus>();
                    records.forEach(r => newRecordsMap.set(r.studentId, r.status));
                    
                    // Check for approved leaves for the selected date and update the map
                    const classStudentIds = students.map(s => s.id);
                    const approvedLeavesForDay = leaves.filter(l => 
                        classStudentIds.includes(l.studentId) &&
                        selectedDate >= l.startDate && selectedDate <= l.endDate
                    );
                    
                    approvedLeavesForDay.forEach(leave => {
                        newRecordsMap.set(leave.studentId, 'on_leave');
                    });
                    
                    setLeaveRequests(leaves); // Store all approved leaves
                    setAttendanceRecords(newRecordsMap);
                });
            }
        };
        fetchAttendanceAndLeave();
    }, [selectedClassId, selectedDate, students]);
    
    const isStudentOnLeave = (studentId: string): boolean => {
         const studentLeaves = leaveRequests.filter(l => l.studentId === studentId && l.status === 'approved');
         return studentLeaves.some(l => selectedDate >= l.startDate && selectedDate <= l.endDate);
    }

    const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
        if (isStudentOnLeave(studentId)) {
            toast({ variant: 'destructive', title: 'Student on Leave', description: 'Cannot change attendance for a student on approved leave.' });
            return;
        }

        setAttendanceRecords(prev => new Map(prev).set(studentId, status));
        startTransition(async () => {
            if (!selectedClassId) return;
            try {
                await markAttendance(selectedClassId, studentId, selectedDate, status, teacher.id);
                toast({
                    title: `Marked ${allUsers.find(u=>u.id === studentId)?.name} as ${status}`,
                });
            } catch {
                toast({ variant: 'destructive', title: 'Failed to save attendance.' });
            }
        });
    };

    const handleClearAttendance = (studentId: string) => {
        if (isStudentOnLeave(studentId)) {
            toast({ variant: 'destructive', title: 'Student on Leave', description: 'Cannot clear attendance for a student on approved leave.' });
            return;
        }
        setAttendanceRecords(prev => {
            const newMap = new Map(prev);
            newMap.delete(studentId);
            return newMap;
        });
        startTransition(async () => {
            if (!selectedClassId) return;
            try {
                await clearAttendance(selectedClassId, studentId, selectedDate);
                toast({
                    title: `Cleared attendance for ${allUsers.find(u=>u.id === studentId)?.name}`,
                });
            } catch {
                toast({ variant: 'destructive', title: 'Failed to clear attendance.' });
            }
        });
    }
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>Mark Attendance</CardTitle>
                <CardDescription>Select a class and date to mark attendance for your students.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <Select value={selectedClassId} onValueChange={setSelectedClassId}>
                        <SelectTrigger className="w-full md:w-[280px]">
                            <SelectValue placeholder="Select a class" />
                        </SelectTrigger>
                        <SelectContent>
                            {teacherClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                     <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className={cn("w-full md:w-auto justify-start text-left font-normal", !selectedDate && "text-muted-foreground")}>
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                            <Calendar mode="single" selected={selectedDate} onSelect={(d) => d && setSelectedDate(d)} initialFocus />
                        </PopoverContent>
                    </Popover>
                    {isPending && <Loader2 className="h-6 w-6 animate-spin" />}
                </div>

                {selectedClassId ? (
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[40%] sm:w-[50%]">Student</TableHead>
                                    <TableHead className="text-center w-[15%] sm:w-[10%]">Status</TableHead>
                                    <TableHead className="text-right w-[45%] sm:w-[40%]">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                        </Table>
                         <ScrollArea className="h-[calc(100vh-500px)]">
                            <Table>
                                <TableBody>
                                    {students.map(student => {
                                        const onLeave = isStudentOnLeave(student.id);
                                        const status = onLeave ? 'on_leave' : attendanceRecords.get(student.id);
                                        return (
                                            <TableRow key={student.id} className={cn(onLeave && 'bg-blue-50 dark:bg-blue-900/20')}>
                                                <TableCell className="w-[40%] sm:w-[50%]">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar className="h-9 w-9">
                                                            <AvatarImage src={student.avatarUrl} />
                                                            <AvatarFallback className={getUserColor(student.name)}>{getUserInitials(student.name)}</AvatarFallback>
                                                        </Avatar>
                                                        <div>
                                                            <p className="font-medium">{student.name}</p>
                                                            <p className="text-sm text-muted-foreground hidden sm:block">{student.email}</p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-center w-[15%] sm:w-[10%]">
                                                     {status ? 
                                                        statusIcons[status] : 
                                                        <span className="text-muted-foreground text-xs">Not Marked</span>}
                                                </TableCell>
                                                <TableCell className="text-right w-[45%] sm:w-[40%]">
                                                    {onLeave ? (
                                                        <Badge variant="outline" className="border-blue-500 text-blue-500">On Approved Leave</Badge>
                                                    ) : (
                                                        <div className="flex flex-wrap items-center justify-end gap-1">
                                                            {statusButtons.map(({status, label}) => (
                                                                <Button 
                                                                    key={status}
                                                                    variant={attendanceRecords.get(student.id) === status ? 'default' : 'outline'}
                                                                    size="sm"
                                                                    onClick={() => handleStatusChange(student.id, status)}
                                                                    disabled={isPending}
                                                                    className="flex-grow sm:flex-grow-0"
                                                                >
                                                                    {label}
                                                                </Button>
                                                            ))}
                                                            <Button 
                                                                variant={'ghost'}
                                                                size="icon"
                                                                onClick={() => handleClearAttendance(student.id)}
                                                                disabled={isPending || !attendanceRecords.has(student.id) || onLeave}
                                                                className="sm:ml-2 text-muted-foreground hover:text-destructive"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })}
                                </TableBody>
                            </Table>
                        </ScrollArea>
                    </div>
                ) : (
                    <div className="text-center py-10 text-muted-foreground">
                        <p>Please select a class to start marking attendance.</p>
                    </div>
                )}

            </CardContent>
        </Card>
    );
}
