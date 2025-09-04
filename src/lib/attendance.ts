

import { faker } from '@faker-js/faker';
import type { AttendanceRecord, AttendanceStatus, SchoolClass, SchoolHoliday, User, LeaveRequest } from '@/types';
import { eachDayOfInterval, startOfMonth, endOfMonth, format, parse, isSameDay, subDays, startOfWeek, endOfWeek, differenceInDays, addDays } from 'date-fns';
import { getUsers } from './users';
import { getClasses } from './classes';

let mockAttendanceRecords: AttendanceRecord[] = [];
let mockHolidays: SchoolHoliday[] = [];
let mockLeaveRequests: LeaveRequest[] = [];
let areRecordsGenerated = false;

const generateMockData = async () => {
    if (areRecordsGenerated) return;

    const allUsers = await getUsers();
    const allClasess = await getClasses();
    const teachers = allUsers.filter(u => u.role === 'staff' || u.role === 'admin');
    const students = allUsers.filter(u => u.role === 'student');


    const today = new Date();
    const monthStart = startOfMonth(today);
    const monthEnd = endOfMonth(today);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: today });

    // Generate some holidays
    mockHolidays.push({ date: new Date(today.getFullYear(), today.getMonth(), 15), title: 'Mid-Month Holiday', type: 'holiday' });
    mockHolidays.push({ date: new Date(today.getFullYear(), today.getMonth(), 25), title: 'Exam Prep Day', type: 'no-school' });

    const holidayDates = new Set(mockHolidays.map(h => format(h.date, 'yyyy-MM-dd')));

    // Generate some approved leave requests
    for (let i = 0; i < 3; i++) {
        const student = faker.helpers.arrayElement(students);
        const parent = allUsers.find(u => u.id === student.parentIds?.[0]);
        if (!parent) continue;

        const startDate = faker.date.recent({ days: 10 });
        const endDate = addDays(startDate, faker.number.int({ min: 1, max: 3}));
        mockLeaveRequests.push({
            id: faker.string.uuid(),
            studentId: student.id,
            parentId: parent.id,
            startDate: startDate,
            endDate: endDate,
            reason: "Family vacation.",
            status: 'approved',
            submittedAt: subDays(startDate, 5),
            resolvedAt: subDays(startDate, 2),
            resolvedBy: teachers[0].id
        });
    }
    // Generate some pending leave requests
     for (let i = 0; i < 5; i++) {
        const student = faker.helpers.arrayElement(students);
        const parent = allUsers.find(u => u.id === student.parentIds?.[0]);
        if (!parent) continue;

        const startDate = faker.date.future({ days: 20 });
        const endDate = addDays(startDate, faker.number.int({ min: 0, max: 4}));
         const existingRequest = mockLeaveRequests.find(r => r.studentId === student.id && r.status === 'pending');
        if (existingRequest) continue;

        mockLeaveRequests.push({
            id: faker.string.uuid(),
            studentId: student.id,
            parentId: parent.id,
            startDate: startDate,
            endDate: endDate,
            reason: faker.helpers.arrayElement([
                "Family function in another city.",
                "Scheduled doctor's appointment.",
                "Attending a wedding.",
                "Personal reasons."
            ]),
            status: 'pending',
            submittedAt: new Date(),
        });
    }


    for (const schoolClass of allClasess) {
        const teacherId = schoolClass.teacherId || teachers[0].id;
        for (const studentId of schoolClass.studentIds) {
            for (const day of daysInMonth) {
                if (day.getDay() === 0 || day.getDay() === 6 || holidayDates.has(format(day, 'yyyy-MM-dd'))) {
                    continue; // Skip weekends and holidays
                }

                if (day > today) continue; // Don't generate for future dates

                // Check for approved leave
                const isOnLeave = mockLeaveRequests.some(lr => 
                    lr.studentId === studentId && 
                    lr.status === 'approved' &&
                    day >= lr.startDate &&
                    day <= lr.endDate
                );

                if (isOnLeave) {
                     mockAttendanceRecords.push({
                        id: faker.string.uuid(),
                        studentId,
                        classId: schoolClass.id,
                        date: day,
                        status: 'on_leave',
                        markedBy: teachers[0].id,
                        timestamp: day,
                    });
                    continue;
                }


                const status: AttendanceStatus = faker.helpers.weightedArrayElement([
                    { weight: 85, value: 'present' },
                    { weight: 5, value: 'absent' },
                    { weight: 7, value: 'late' },
                    { weight: 3, value: 'early_exit' },
                ]);

                mockAttendanceRecords.push({
                    id: faker.string.uuid(),
                    studentId,
                    classId: schoolClass.id,
                    date: day,
                    status,
                    markedBy: teacherId,
                    timestamp: faker.date.between({ from: day, to: new Date(day.getTime() + 8 * 60 * 60 * 1000) }),
                });
            }
        }
    }
    
    areRecordsGenerated = true;
};

export const getAttendanceForClass = async (classId: string, date: Date): Promise<AttendanceRecord[]> => {
    if (!areRecordsGenerated) await generateMockData();
    const dateStr = format(date, 'yyyy-MM-dd');
    return mockAttendanceRecords.filter(rec => 
        rec.classId === classId && format(rec.date, 'yyyy-MM-dd') === dateStr
    );
};

export const getAttendanceForStudent = async (studentId: string, month: Date): Promise<AttendanceRecord[]> => {
    if (!areRecordsGenerated) await generateMockData();
    const monthStart = startOfMonth(month);
    const monthEnd = endOfMonth(month);
    return mockAttendanceRecords.filter(rec => 
        rec.studentId === studentId && rec.date >= monthStart && rec.date <= monthEnd
    );
};

export const getHolidaysForMonth = async (month: Date): Promise<SchoolHoliday[]> => {
     if (!areRecordsGenerated) await generateMockData();
     const monthStart = startOfMonth(month);
     const monthEnd = endOfMonth(month);
     return mockHolidays.filter(h => h.date >= monthStart && h.date <= monthEnd);
}

export const markAttendance = async (classId: string, studentId: string, date: Date, status: AttendanceStatus, markedBy: string): Promise<AttendanceRecord> => {
    if (!areRecordsGenerated) await generateMockData();
    
    const existingRecord = mockAttendanceRecords.find(rec =>
        rec.classId === classId && rec.studentId === studentId && isSameDay(rec.date, date)
    );

    if (existingRecord) {
        existingRecord.status = status;
        existingRecord.markedBy = markedBy;
        existingRecord.timestamp = new Date();
        existingRecord.isOverride = true;
        return existingRecord;
    }

    const newRecord: AttendanceRecord = {
        id: faker.string.uuid(),
        classId,
        studentId,
        date,
        status,
        markedBy,
        timestamp: new Date(),
    };
    mockAttendanceRecords.push(newRecord);
    return newRecord;
};

export const clearAttendance = async (classId: string, studentId: string, date: Date): Promise<{ success: boolean }> => {
    if (!areRecordsGenerated) await generateMockData();
    const initialLength = mockAttendanceRecords.length;
    mockAttendanceRecords = mockAttendanceRecords.filter(rec => 
        !(rec.classId === classId && rec.studentId === studentId && isSameDay(rec.date, date))
    );
    return { success: initialLength > mockAttendanceRecords.length };
};

export const getAttendanceSummary = async (startDate: Date, endDate: Date): Promise<Record<string, number>> => {
    if (!areRecordsGenerated) await generateMockData();
    
    const targetDate = endDate > new Date() ? new Date() : endDate;
    
    const recordsForTargetDay = mockAttendanceRecords.filter(r => isSameDay(r.date, targetDate));
    
    const summary: Record<AttendanceStatus, number> = {
        present: 0,
        absent: 0,
        late: 0,
        early_exit: 0,
        on_leave: 0,
    };
    
    const countedStudents = new Set<string>();

    recordsForTargetDay.forEach(record => {
        if (!countedStudents.has(record.studentId)) {
            summary[record.status]++;
            countedStudents.add(record.studentId);
        }
    });

    return summary;
};

export const getAttendanceTrend = async (startDate: Date, endDate: Date): Promise<{date: string, present: number, absent: number, late: number, early_exit: number}[]> => {
    if (!areRecordsGenerated) await generateMockData();
    const trendData: {date: string, present: number, absent: number, late: number, early_exit: number}[] = [];
    
    const days = eachDayOfInterval({ start: startDate, end: endDate });

    if (differenceInDays(endDate, startDate) <= 8) { // Daily trend for a week or less
        for (const day of days) {
            const records = mockAttendanceRecords.filter(r => isSameDay(r.date, day));
            
            const summary: Record<AttendanceStatus, number> = { present: 0, absent: 0, late: 0, early_exit: 0, on_leave: 0 };
            const countedStudents = new Set<string>();
            records.forEach(r => {
                if (!countedStudents.has(r.studentId)) {
                    summary[r.status]++;
                    countedStudents.add(r.studentId);
                }
            });

            trendData.push({
                date: format(day, 'MMM d'),
                ...summary,
            });
        }
    } else { // Weekly trend for a month
        let currentWeekStart = startOfWeek(startDate, { weekStartsOn: 1 });
        while(currentWeekStart <= endDate) {
            const currentWeekEnd = endOfWeek(currentWeekStart, { weekStartsOn: 1 });
            const weekRecords = mockAttendanceRecords.filter(r => r.date >= currentWeekStart && r.date <= currentWeekEnd);
            
            const summary: Record<AttendanceStatus, number> = { present: 0, absent: 0, late: 0, early_exit: 0, on_leave: 0 };
            const countedStudents = new Set<string>();
            weekRecords.forEach(r => {
                 if (!countedStudents.has(r.studentId)) {
                    summary[r.status]++;
                    countedStudents.add(r.studentId);
                }
            });

            trendData.push({
                date: `Wk ${format(currentWeekStart, 'w')}`,
                ...summary,
            });
            currentWeekStart = addDays(currentWeekStart, 7);
        }
    }

    return trendData;
};

export const getLeaveRequests = async (status?: 'pending' | 'approved' | 'rejected'): Promise<LeaveRequest[]> => {
    if (!areRecordsGenerated) await generateMockData();
    let requests = mockLeaveRequests;
    if (status) {
        requests = requests.filter(d => d.status === status);
    }
    return requests.sort((a,b) => b.submittedAt.getTime() - a.submittedAt.getTime());
};

export const approveLeave = async (requestId: string, adminId: string): Promise<LeaveRequest> => {
    const request = mockLeaveRequests.find(d => d.id === requestId);
    if (!request) throw new Error('Leave request not found');
    
    request.status = 'approved';
    request.resolvedAt = new Date();
    request.resolvedBy = adminId;
    
    return request;
};

export const rejectLeave = async (requestId: string, adminId: string): Promise<LeaveRequest> => {
    const request = mockLeaveRequests.find(d => d.id === requestId);
    if (!request) throw new Error('Leave request not found');
    
    request.status = 'rejected';
    request.resolvedAt = new Date();
    request.resolvedBy = adminId;
    
    return request;
};

export const applyForLeave = async (application: Omit<LeaveRequest, 'id' | 'status' | 'submittedAt'>): Promise<LeaveRequest> => {
    const newRequest: LeaveRequest = {
        ...application,
        id: faker.string.uuid(),
        status: 'pending',
        submittedAt: new Date(),
    };
    mockLeaveRequests.unshift(newRequest);
    return newRequest;
}

export const getDetailedAttendanceByStatus = async (date: Date, status: AttendanceStatus): Promise<AttendanceRecord[]> => {
    if (!areRecordsGenerated) await generateMockData();
    
    const recordsForDay = mockAttendanceRecords.filter(r => isSameDay(r.date, date));
    
    // Ensure we only return one record per student for that day.
    const latestRecords = new Map<string, AttendanceRecord>();
    recordsForDay.forEach(record => {
        const existing = latestRecords.get(record.studentId);
        if (!existing || record.timestamp > existing.timestamp) {
            latestRecords.set(record.studentId, record);
        }
    });

    const finalRecords = Array.from(latestRecords.values());
    return finalRecords.filter(r => r.status === status);
};
