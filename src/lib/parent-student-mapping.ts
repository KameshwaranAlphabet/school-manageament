
import { getUsers } from './users';
import type { ParentStudentMapping, User } from '@/types';

// This is a mock implementation. In a real app, this would be a database.

export const getParentStudentMappings = async (): Promise<ParentStudentMapping[]> => {
    const users = await getUsers();
    const students = users.filter(u => u.role === 'student');
    
    return students.map(student => ({
        studentId: student.id,
        parentIds: student.parentIds || [],
    }));
};

export const updateParentStudentMapping = async (studentId: string, parentIds: string[]): Promise<ParentStudentMapping> => {
    // In a real database, this would be a single transaction.
    // Here, we'll just update the mock user objects.

    const users = await getUsers();
    
    // Find the student
    const student = users.find(u => u.id === studentId);
    if (!student) {
        throw new Error('Student not found');
    }

    const oldParentIds = student.parentIds || [];

    // Update student
    student.parentIds = parentIds;

    // Remove student from old parents who are no longer linked
    const removedParentIds = oldParentIds.filter(id => !parentIds.includes(id));
    removedParentIds.forEach(parentId => {
        const parent = users.find(u => u.id === parentId);
        if (parent && parent.childrenIds) {
            parent.childrenIds = parent.childrenIds.filter(id => id !== studentId);
        }
    });

    // Add student to new parents
    const addedParentIds = parentIds.filter(id => !oldParentIds.includes(id));
    addedParentIds.forEach(parentId => {
        const parent = users.find(u => u.id === parentId);
        if (parent) {
            if (!parent.childrenIds) {
                parent.childrenIds = [];
            }
            if (!parent.childrenIds.includes(studentId)) {
                 parent.childrenIds.push(studentId);
            }
        }
    });


    return { studentId, parentIds };
};
