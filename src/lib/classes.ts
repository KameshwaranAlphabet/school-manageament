import { faker } from '@faker-js/faker';
import type { SchoolClass, User } from '@/types';
import { getUsers } from './users';

let mockClasses: SchoolClass[] = [];

const generateClasses = async () => {
    if (mockClasses.length > 0) return;

    const users = await getUsers();
    const teachers = users.filter(u => u.role === 'staff');
    const students = users.filter(u => u.role === 'student');

    for (let i = 0; i < 5; i++) {
        const classStudents = faker.helpers.arrayElements(students, faker.number.int({ min: 5, max: 15 }));
        mockClasses.push({
            id: faker.string.uuid(),
            name: `${faker.lorem.word().charAt(0).toUpperCase() + faker.lorem.word().slice(1)} ${faker.number.int({ min: 1, max: 12 })}`,
            description: faker.lorem.sentence(),
            teacherId: faker.helpers.arrayElement(teachers).id,
            studentIds: classStudents.map(s => s.id),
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
    const newClass: SchoolClass = { ...classData, id: faker.string.uuid() };
    mockClasses.push(newClass);
    return Promise.resolve(newClass);
};

export const updateClass = async (updatedClass: SchoolClass): Promise<SchoolClass> => {
    mockClasses = mockClasses.map(c => c.id === updatedClass.id ? updatedClass : c);
    return Promise.resolve(updatedClass);
};

export const deleteClass = async (classId: string): Promise<{ success: boolean }> => {
    const initialLength = mockClasses.length;
    mockClasses = mockClasses.filter(c => c.id !== classId);
    return Promise.resolve({ success: mockClasses.length < initialLength });
};
