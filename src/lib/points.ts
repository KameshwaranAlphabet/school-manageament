
import { faker } from '@faker-js/faker';
import type { PointCriterion, PointEvent, User } from '@/types';
import { getUsers } from './users';
import { getHouses } from './houses';

let mockCriteria: PointCriterion[] = [
    // Positive
    { id: 'crit-1', name: 'Homework Complete', points: 5, active: true, createdBy: 'user-admin-01' },
    { id: 'crit-2', name: 'Class Participation', points: 3, active: true, createdBy: 'user-admin-01' },
    { id: 'crit-3', name: 'Helping a Classmate', points: 4, active: true, createdBy: 'user-admin-01' },
    { id: 'crit-4', name: 'Excellent Test Score', points: 10, active: true, createdBy: 'user-admin-01' },
    { id: 'crit-5', name: 'On-Time Submission', points: 3, active: true, createdBy: 'user-admin-01' },
    // Negative
    { id: 'crit-6', name: 'Late to Class', points: -5, active: true, createdBy: 'user-admin-01' },
    { id: 'crit-7', name: 'Incomplete Homework', points: -3, active: true, createdBy: 'user-admin-01' },
    { id: 'crit-8', name: 'Disruptive Behavior', points: -4, active: true, createdBy: 'user-admin-01' },
    { id: 'crit-9', name: 'Unexcused Absence', points: -7, active: true, createdBy: 'user-admin-01' },
    { id: 'crit-10', name: 'Cheating', points: -10, active: true, createdBy: 'user-admin-01' },
];

let mockPointEvents: PointEvent[] = [];

// This function generates some initial point events and should be run once.
let areEventsGenerated = false;
const generateInitialEvents = async () => {
    if (areEventsGenerated) return;

    const users = await getUsers();
    const students = users.filter(u => u.role === 'student');
    const staff = users.filter(u => u.role === 'staff' || u.role === 'admin');

    if (students.length === 0 || staff.length === 0) return;

    for (let i = 0; i < 50; i++) {
        const student = faker.helpers.arrayElement(students);
        const criterion = faker.helpers.arrayElement(mockCriteria);
        
        const event: PointEvent = {
            id: faker.string.uuid(),
            studentId: student.id,
            points: criterion.points,
            criteriaId: criterion.id,
            assignedBy: faker.helpers.arrayElement(staff).id,
            timestamp: faker.date.recent({ days: 30 }),
        };
        
        mockPointEvents.push(event);
    }
    
    // Tally up all points for each student
    const studentPoints = new Map<string, number>();
    mockPointEvents.forEach(event => {
        const currentPoints = studentPoints.get(event.studentId) || 0;
        studentPoints.set(event.studentId, currentPoints + event.points);
    });

    // Update the main user objects
    students.forEach(student => {
        student.totalPoints = studentPoints.get(student.id) || 0;
    });
    
    areEventsGenerated = true;
};

export const getPointCriteria = async (): Promise<PointCriterion[]> => {
    return Promise.resolve(mockCriteria);
};

export const getRecentPointEvents = async (limit = 10): Promise<PointEvent[]> => {
     if (!areEventsGenerated) {
        await generateInitialEvents();
    }
    return Promise.resolve(
        mockPointEvents.sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, limit)
    );
};

export const getStudentLeaderboard = async (limit = 10): Promise<User[]> => {
     if (!areEventsGenerated) {
        await generateInitialEvents();
    }
    const users = await getUsers();
    const students = users.filter(u => u.role === 'student');

    return Promise.resolve(
        students.sort((a,b) => (b.totalPoints || 0) - (a.totalPoints || 0)).slice(0, limit)
    );
};

export const getStudentNightmareLeaderboard = async (limit = 10): Promise<User[]> => {
    if (!areEventsGenerated) {
       await generateInitialEvents();
   }
   const users = await getUsers();
   const students = users.filter(u => u.role === 'student' && (u.totalPoints || 0) < 0);

   return Promise.resolve(
       students.sort((a,b) => (a.totalPoints || 0) - (b.totalPoints || 0)).slice(0, limit)
   );
};

export const awardPoints = async (studentId: string, criteriaId: string, assignedById: string): Promise<PointEvent> => {
    if (!areEventsGenerated) {
        await generateInitialEvents();
    }
    const criterion = mockCriteria.find(c => c.id === criteriaId);
    if (!criterion) throw new Error("Criterion not found");

    const users = await getUsers();
    const student = users.find(u => u.id === studentId);
    if (!student) throw new Error("Student not found");

    const newEvent: PointEvent = {
        id: faker.string.uuid(),
        studentId,
        points: criterion.points,
        criteriaId,
        assignedBy: assignedById,
        timestamp: new Date(),
    };

    mockPointEvents.unshift(newEvent);

    if (!student.totalPoints) student.totalPoints = 0;
    student.totalPoints += newEvent.points;

    return Promise.resolve(newEvent);
};

export const awardPointsToHouse = async (houseId: string, points: number, reason: string, assignedById: string) => {
    if (!areEventsGenerated) {
        await generateInitialEvents();
    }
    
    // Create a new criterion for this bulk award
    const criterion: PointCriterion = {
        id: faker.string.uuid(),
        name: `Admin Award: ${reason}`,
        points,
        active: false, // This is a one-off criterion
        createdBy: assignedById,
    };
    mockCriteria.push(criterion);

    const allUsers = await getUsers();
    const studentsInHouse = allUsers.filter(u => u.role === 'student' && u.houseId === houseId);

    const events: PointEvent[] = [];
    studentsInHouse.forEach(student => {
        const newEvent: PointEvent = {
            id: faker.string.uuid(),
            studentId: student.id,
            points: criterion.points,
            criteriaId: criterion.id,
            assignedBy: assignedById,
            timestamp: new Date(),
        };
        events.push(newEvent);

        if (!student.totalPoints) student.totalPoints = 0;
        student.totalPoints += newEvent.points;
    });

    mockPointEvents.unshift(...events);

    return { success: true, count: studentsInHouse.length };
};
