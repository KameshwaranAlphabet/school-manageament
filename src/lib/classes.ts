
import { faker } from '@faker-js/faker';
import type { SchoolClass, User, Department } from '@/types';
import { getUsers } from './users';

let mockClasses: SchoolClass[] = [];

const generateClasses = async () => {
    if (mockClasses.length > 0) return;

    const users = await getUsers();
    const teachers = users.filter(u => u.role === 'staff');
    const students = users.filter(u => u.role === 'student');
    const departments: Department[] = ['PYP', 'MYP', 'DP', 'EYP - PC', 'EYP - SMC'];
    const subjects = ['Mathematics', 'English Language Arts', 'Science', 'History', 'Geography', 'Art', 'Music', 'Physical Education'];

    if (teachers.length === 0) return;

    for (let i = 0; i < 10; i++) {
        const gradeNumber = faker.number.int({ min: 1, max: 12 });
        const classStudents = faker.helpers.arrayElements(students, faker.number.int({ min: 5, max: 15 }));

        const newClass: SchoolClass = {
            id: faker.string.uuid(),
            name: `Grade ${gradeNumber} ${faker.helpers.arrayElement(subjects)}`,
            description: `A standard curriculum for Grade ${gradeNumber} ${faker.helpers.arrayElement(subjects)}.`,
            teacherId: faker.helpers.arrayElement(teachers).id,
            studentIds: classStudents.map(s => s.id),
            grade: `Grade ${gradeNumber}`,
            department: faker.helpers.arrayElement(departments),
        };
        
        mockClasses.push(newClass);

        // Assign this class to the students and teacher
        const teacher = users.find(u => u.id === newClass.teacherId);
        if (teacher) {
            if (!teacher.classIds) teacher.classIds = [];
            teacher.classIds.push(newClass.id);
        }
        classStudents.forEach(student => {
            const studentUser = users.find(u => u.id === student.id);
            if (studentUser) {
                if (!studentUser.classIds) studentUser.classIds = [];
                studentUser.classIds.push(newClass.id);
            }
        });
    }
}

// Note: This needs to be called, but since it's async, we can't do it at the top level.
// We will call it inside getClasses to ensure data is generated.

export const getClasses = async (): Promise<SchoolClass[]> => {
    if (mockClasses.length === 0) {
        await generateClasses();
    }
    return Promise.resolve(mockClasses);
};

export const addClass = async (classData: Omit<SchoolClass, 'id'>): Promise<SchoolClass> => {
    const gradeMatch = classData.name.match(/Grade \d+/);
    const grade = gradeMatch ? gradeMatch[0] : undefined;
    const newClass: SchoolClass = { ...classData, id: faker.string.uuid(), grade };
    mockClasses.push(newClass);
    return Promise.resolve(newClass);
};

export const updateClass = async (updatedClass: SchoolClass): Promise<SchoolClass> => {
    const gradeMatch = updatedClass.name.match(/Grade \d+/);
    const grade = gradeMatch ? gradeMatch[0] : undefined;
    const finalClass = { ...updatedClass, grade };
    mockClasses = mockClasses.map(c => c.id === updatedClass.id ? finalClass : c);
    return Promise.resolve(finalClass);
};

export const deleteClass = async (classId: string): Promise<{ success: boolean }> => {
    const initialLength = mockClasses.length;
    mockClasses = mockClasses.filter(c => c.id !== classId);
    return Promise.resolve({ success: mockClasses.length < initialLength });
};
