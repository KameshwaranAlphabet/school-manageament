
import { faker } from '@faker-js/faker';
import type { AttendanceRecord, AttendanceStatus, SchoolClass, SchoolHoliday, User, AttendanceDispute } from '@/types';
import { eachDayOfInterval, startOfMonth, endOfMonth, format, parse, isSameDay, subDays } from 'date-fns';
import { getUsers } from './users';
import { getClasses } from './classes';

let mockAttendanceRecords: AttendanceRecord[] = [];
let mockHolidays: SchoolHoliday[] = [];
let mockDisputes: AttendanceDispute[] = [];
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
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

    // Generate some holidays
    mockHolidays.push({ date: new Date(today.getFullYear(), today.getMonth(), 15), title: 'Mid-Month Holiday', type: 'holiday' });
    mockHolidays.push({ date: new Date(today.getFullYear(), today.getMonth(), 25), title: 'Exam Prep Day', type: 'no-school' });

    const holidayDates = new Set(mockHolidays.map(h => format(h.date, 'yyyy-MM-dd')));

    for (const schoolClass of allClasess) {
        const teacherId = schoolClass.teacherId || teachers[0].id;
        for (const studentId of schoolClass.studentIds) {
            for (const day of daysInMonth) {
                if (day.getDay() === 0 || day.getDay() === 6 || holidayDates.has(format(day, 'yyyy-MM-dd'))) {
                    continue; // Skip weekends and holidays
                }

                if (day > today) continue; // Don't generate for future dates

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

    // Generate some disputes for absent/late records
    const disputableRecords = mockAttendanceRecords.filter(r => r.status === 'absent' || r.status === 'late');
    const disputeReasons = [
        "I was present in class, there must be a mistake.",
        "I had a doctor's appointment and submitted a note.",
        "I was marked late but I arrived on time.",
        "My bus was delayed, which caused me to be late."
    ];
    for (let i = 0; i < 5; i++) {
        const record = faker.helpers.arrayElement(disputableRecords);
        if(!record) continue;
        mockDisputes.push({
            id: faker.string.uuid(),
            studentId: record.studentId,
            attendanceRecordId: record.id,
            reason: faker.helpers.arrayElement(disputeReasons),
            submittedAt: new Date(record.date.getTime() + 24 * 60 * 60 * 1000), // Submitted next day
            status: 'pending'
        })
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

export const getDailyAttendanceSummary = async (date: Date): Promise<Record<AttendanceStatus, number>> => {
    if (!areRecordsGenerated) await generateMockData();
    const dateStr = format(date, 'yyyy-MM-dd');
    const records = mockAttendanceRecords.filter(r => format(r.date, 'yyyy-MM-dd') === dateStr);
    
    const summary: Record<AttendanceStatus, number> = {
        present: 0,
        absent: 0,
        late: 0,
        early_exit: 0,
    };
    
    records.forEach(record => {
        summary[record.status]++;
    });

    return summary;
};

export const getWeeklyAttendanceTrend = async (date: Date): Promise<{date: string, present: number, absent: number, late: number, early_exit: number}[]> => {
    if (!areRecordsGenerated) await generateMockData();
    const weekData: {date: string, present: number, absent: number, late: number, early_exit: number}[] = [];
    
    for (let i = 6; i >= 0; i--) {
        const day = subDays(date, i);
        const dateStr = format(day, 'yyyy-MM-dd');
        const records = mockAttendanceRecords.filter(r => format(r.date, 'yyyy-MM-dd') === dateStr);
        
        const present = records.filter(r => r.status === 'present').length;
        const absent = records.filter(r => r.status === 'absent').length;
        const late = records.filter(r => r.status === 'late').length;
        const early_exit = records.filter(r => r.status === 'early_exit').length;
        
        weekData.push({
            date: format(day, 'MMM d'),
            present,
            absent,
            late,
            early_exit,
        });
    }

    return weekData;
};

export const getAttendanceDisputes = async (): Promise<AttendanceDispute[]> => {
    if (!areRecordsGenerated) await generateMockData();
    return mockDisputes.filter(d => d.status === 'pending');
};

export const resolveDispute = async (disputeId: string, newStatus: 'approved' | 'rejected', adminId: string): Promise<AttendanceDispute> => {
    const dispute = mockDisputes.find(d => d.id === disputeId);
    if (!dispute) throw new Error('Dispute not found');
    
    dispute.status = newStatus;
    dispute.resolvedAt = new Date();
    dispute.resolvedBy = adminId;
    
    if (newStatus === 'approved') {
        const record = mockAttendanceRecords.find(r => r.id === dispute.attendanceRecordId);
        if (record) {
            record.status = 'present';
            record.isExcused = true;
            record.isOverride = true;
        }
    }
    
    return dispute;
};
