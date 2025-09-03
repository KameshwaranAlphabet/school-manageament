

import { faker } from '@faker-js/faker';
import type { Subject } from '@/types';

let mockSubjects: Subject[] = [
    { id: 'sub-break', name: 'Snack Break' },
    { id: 'sub-lunch', name: 'Lunch Break' },
    { id: 'sub-1', name: 'Mathematics' },
    { id: 'sub-2', name: 'English' },
    { id: 'sub-3', name: 'Science' },
    { id: 'sub-4', name: 'Social Studies' },
    { id: 'sub-5', name: 'History' },
    { id: 'sub-6', name: 'Geography' },
    { id: 'sub-7', name: 'Physics' },
    { id: 'sub-8', name: 'Chemistry' },
    { id: 'sub-9', name: 'Biology' },
    { id: 'sub-10', name: 'Computer Science' },
    { id: 'sub-11', name: 'Physical Education' },
    { id: 'sub-12', name: 'Art' },
    { id: 'sub-13', name: 'Music' },
    { id: 'sub-14', name: 'Drama' },
    { id: 'sub-15', name: 'Theory of Knowledge' },
];

export const getSubjects = async (): Promise<Subject[]> => {
    return Promise.resolve(mockSubjects.sort((a,b) => a.name.localeCompare(b.name)));
};

export const addSubject = async (name: string): Promise<Subject> => {
    const newSubject: Subject = {
        id: faker.string.uuid(),
        name,
    };
    mockSubjects.push(newSubject);
    return Promise.resolve(newSubject);
};

export const updateSubject = async (updatedSubject: Subject): Promise<Subject> => {
    mockSubjects = mockSubjects.map(s => s.id === updatedSubject.id ? updatedSubject : s);
    return Promise.resolve(updatedSubject);
};

export const deleteSubject = async (subjectId: string): Promise<{ success: boolean }> => {
    const initialLength = mockSubjects.length;
    mockSubjects = mockSubjects.filter(s => s.id !== subjectId);
    return Promise.resolve({ success: mockSubjects.length < initialLength });
};
