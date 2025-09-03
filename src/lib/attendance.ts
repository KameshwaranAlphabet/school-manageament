
import { faker } from '@faker-js/faker';
import type { AttendanceRecord, AttendanceStatus, SchoolClass, SchoolHoliday, User } from '@/types';
import { eachDayOfInterval, startOfMonth, endOfMonth, format, parse, isSameDay } from 'date-fns';
import { getUsers } from './users';
import { getClasses } from './classes';

let mockAttendanceRecords: AttendanceRecord[] = [];
let mockHolidays: SchoolHoliday[] = [];
let areRecordsGenerated = false;

const generateMockData = async () => {
    if (areRecordsGenerated) return;

    const allUsers = await getUsers();
    const allClasess = await getClasses();
    const teachers = allUsers.filter(u => u.role === 'staff' || u.role === 'admin');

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
