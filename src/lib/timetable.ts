

import { faker } from '@faker-js/faker';
import type { Timetable, TimetableEntry, Subject, Room, User, SchoolClass, TimetableViewType } from '@/types';
import { getSubjects } from './subjects';
import { getRooms } from './rooms';
import { getUsers } from './users';
import { getClasses } from './classes';

let mockTimetables: Timetable[] = [];
let areTimetablesGenerated = false;

const daysOfWeek: TimetableEntry['day'][] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const BREAK_SUBJECT_ID = 'sub-break';
const LUNCH_SUBJECT_ID = 'sub-lunch';

const generateTimetables = async () => {
    if (areTimetablesGenerated) return;

    const subjects = await getSubjects();
    const rooms = await getRooms();
    const allUsers = await getUsers();
    const teachers = allUsers.filter(u => u.role === 'staff');
    const classes = await getClasses();

    if (!subjects.length || !rooms.length || !teachers.length || !classes.length) {
        console.error("Missing base data to generate timetables.");
        return;
    }

    const classTimetables: Timetable[] = [];

    for (const schoolClass of classes) {
        const entries: TimetableEntry[] = [];
        const classSubjects = faker.helpers.arrayElements(subjects, 5); // Each class has 5 subjects for simplicity
        const totalPeriods = schoolClass.name.includes("Grade 11") || schoolClass.name.includes("Grade 12") ? 10 : 8;

        for (const day of daysOfWeek) {
            const dailySchedule = new Set<string>(); // Used to track teacher/room usage for the day
            
            // Add breaks
            entries.push({
                id: faker.string.uuid(), day, period: 3, subjectId: BREAK_SUBJECT_ID, teacherId: '', roomId: '', classId: schoolClass.id
            });
             entries.push({
                id: faker.string.uuid(), day, period: 5, subjectId: LUNCH_SUBJECT_ID, teacherId: '', roomId: '', classId: schoolClass.id
            });

            for (let period = 1; period <= totalPeriods; period++) {
                if (period === 3 || period === 5) continue; // Skip break periods

                if (Math.random() > 0.85) continue; // 15% chance of a free period

                let assignedTeacher: User | undefined;
                let assignedRoom: Room | undefined;
                let assignedSubject: Subject | undefined;

                for (const subject of faker.helpers.shuffle(classSubjects)) {
                     const teacher = faker.helpers.arrayElement(teachers);
                     const room = faker.helpers.arrayElement(rooms);
                     
                     const teacherKey = `${day}-${period}-${teacher.id}`;
                     const roomKey = `${day}-${period}-${room.id}`;

                     if (!dailySchedule.has(teacherKey) && !dailySchedule.has(roomKey)) {
                         assignedTeacher = teacher;
                         assignedRoom = room;
                         assignedSubject = subject;
                         dailySchedule.add(teacherKey);
                         dailySchedule.add(roomKey);
                         break;
                     }
                }
                
                if (assignedTeacher && assignedRoom && assignedSubject && assignedSubject.id !== BREAK_SUBJECT_ID && assignedSubject.id !== LUNCH_SUBJECT_ID) {
                    entries.push({
                        id: faker.string.uuid(),
                        day,
                        period,
                        subjectId: assignedSubject.id,
                        teacherId: assignedTeacher.id,
                        roomId: assignedRoom.id,
                        classId: schoolClass.id
                    });
                }
            }
        }
        
        classTimetables.push({
            id: faker.string.uuid(),
            type: 'class',
            refId: schoolClass.id,
            entries
        });
    }

    // Now, derive teacher and room timetables from class timetables
    const teacherTimetables = new Map<string, Timetable>();
    const roomTimetables = new Map<string, Timetable>();

    classTimetables.forEach(classTt => {
        classTt.entries.forEach(entry => {
            if (!entry.teacherId || !entry.roomId) return; // Skip break entries
            // Teacher timetable
            if (!teacherTimetables.has(entry.teacherId)) {
                teacherTimetables.set(entry.teacherId, {
                    id: faker.string.uuid(),
                    type: 'teacher',
                    refId: entry.teacherId,
                    entries: []
                });
            }
            teacherTimetables.get(entry.teacherId)!.entries.push(entry);

            // Room timetable
             if (!roomTimetables.has(entry.roomId)) {
                roomTimetables.set(entry.roomId, {
                    id: faker.string.uuid(),
                    type: 'room',
                    refId: entry.roomId,
                    entries: []
                });
            }
            roomTimetables.get(entry.roomId)!.entries.push(entry);
        });
    });

    mockTimetables = [
        ...classTimetables,
        ...Array.from(teacherTimetables.values()),
        ...Array.from(roomTimetables.values())
    ];

    areTimetablesGenerated = true;
};

export const getTimetables = async (): Promise<Timetable[]> => {
    if (!areTimetablesGenerated) {
        await generateTimetables();
    }
    return Promise.resolve(mockTimetables);
};

export const updateTimetableEntry = async (
    timetableId: string,
    day: TimetableEntry['day'],
    period: number,
    updatedFields: Partial<Omit<TimetableEntry, 'id' | 'day' | 'period'>>
): Promise<Timetable> => {
    const timetable = mockTimetables.find(t => t.id === timetableId);
    if (!timetable) {
        throw new Error('Timetable not found');
    }

    let entry = timetable.entries.find(e => e.day === day && e.period === period);

    if (entry) {
        // Update existing entry
        Object.assign(entry, updatedFields);
    } else {
        // Create new entry
        const requiredFields = ['classId', 'subjectId', 'teacherId', 'roomId'];
        const hasAllRequired = requiredFields.every(field => field in updatedFields);

        if (hasAllRequired) {
             entry = {
                id: faker.string.uuid(),
                day,
                period,
                ...updatedFields
            } as TimetableEntry;
            timetable.entries.push(entry);
        } else {
            // Not enough info to create a new entry, do nothing
            return timetable;
        }
    }
    
    // In a real app, you would have to rebuild the derived teacher and room timetables here.
    // For this mock, we will assume the change is reflected.

    return Promise.resolve(timetable);
};
